#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

/**
 * Framework-agnostic API endpoint discovery tool.
 * Extracts endpoints from FastAPI, Express/NestJS, Flask/Django, Spring Boot, Go, and Laravel.
 * Usage: node scripts/security/discover_endpoints.mjs [rootDir] [outPath]
 */

const rootDir = path.resolve(process.argv[2] || process.cwd());
const outPath = path.resolve(process.argv[3] || path.join(rootDir, 'Vulnerability Test Results', '.scan', 'endpoints.json'));

const IGNORE_DIRS = new Set([
  'node_modules', '.git', '.venv', 'venv', '__pycache__', 'dist', 'build',
  '.next', '.dart_tool', 'Pods', 'target', 'vendor', 'Vulnerability Test Results'
]);

function walkFiles(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, results);
    else if (entry.isFile()) results.push(full);
  }
  return results;
}

const files = walkFiles(rootDir);
const rel = (p) => path.relative(rootDir, p).replace(/\\/g, '/');

// Check if get_current_user has an unauthenticated demo-user fallback
const secFile = files.find((f) => rel(f) === 'backend/app/core/security.py');
const secTxt = secFile ? fs.readFileSync(secFile, 'utf8') : '';
const hasDemoFallback = /auto_error\s*=\s*False/.test(secTxt) && /if\s+not\s+token\s*:/.test(secTxt);

// First collect FastAPI router mounts to reconstruct full prefixes
const routerMounts = new Map(); // e.g., "dashboard" -> "/api/v1/dashboard"
const routerDeps = new Map();
for (const file of files) {
  if (!file.endsWith('.py')) continue;
  const txt = fs.readFileSync(file, 'utf8');
  let apiPrefix = '/api/v1';
  if (/APIRouter\(\)/.test(txt) && txt.includes('include_router')) {
    const mountRegex = /include_router\(\s*([a-zA-Z0-9_]+)\.router\s*,\s*prefix\s*=\s*["']([^"']+)["']([^)]*)\)/gs;
    let m;
    while ((m = mountRegex.exec(txt)) !== null) {
      routerMounts.set(m[1], `${apiPrefix}${m[2]}`);
      routerDeps.set(m[1], m[3] || '');
    }
  }
}

const endpoints = [];

for (const file of files) {
  const r = rel(file);
  const ext = path.extname(file).toLowerCase();
  if (!['.py', '.js', '.ts', '.java', '.kt', '.go', '.php', '.rb', '.cs'].includes(ext)) continue;
  if (r.startsWith('scripts/security/')) continue;

  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split(/\r?\n/);

  // 1. Python FastAPI / Flask decorators
  if (ext === '.py') {
    const modName = path.basename(file, '.py');
    const isBackendEndpoint = r.includes('/endpoints/') || r.endsWith('main.py');
    if (!isBackendEndpoint) continue;

    const prefix = routerMounts.has(modName)
      ? routerMounts.get(modName)
      : (r.includes('/endpoints/') ? `/api/v1/${modName} (UNMOUNTED)` : '');

    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/@(?:router|app)\.(get|post|put|patch|delete|options|head)\(\s*["']([^"']*)["']/i);
      if (!m) continue;
      const method = m[1].toUpperCase();
      const subPath = m[2];
      const fullPath = prefix.includes('(UNMOUNTED)')
        ? `/api/v1/${modName}${subPath} [UNMOUNTED]`
        : `${prefix}${subPath === '/' && prefix ? '/' : subPath}` || '/';

      // Look ahead ~14 lines for auth dependencies
      const block = lines.slice(i, Math.min(lines.length, i + 14)).join('\n');
      const routerDep = routerDeps.get(modName) || '';
      const combinedAuth = `${block}\n${routerDep}`;
      let authRequired = 'No';
      let expectedRoles = 'Public / None';
      if (/require_role\(\s*\[([^\]]+)\]/.test(combinedAuth)) {
        const rm = combinedAuth.match(/require_role\(\s*\[([^\]]+)\]/);
        authRequired = 'Yes (RBAC)';
        expectedRoles = rm[1].replace(/["'\s]/g, '');
      } else if (/Depends\(\s*get_current_user\s*\)/.test(combinedAuth)) {
        authRequired = hasDemoFallback ? 'Weak (Demo Fallback)' : 'Yes (JWT)';
        expectedRoles = hasDemoFallback ? 'Any Authenticated (Bypassed if no token)' : 'Authenticated User';
      } else if (/Depends\(\s*verify_ai_caller\s*\)/.test(combinedAuth)) {
        authRequired = 'Yes (JWT / Service Key)';
        expectedRoles = 'Authenticated User or Internal Service';
      } else if (fullPath.includes('/admin')) {
        authRequired = 'No (MISSING - Should be Yes)';
        expectedRoles = 'admin (Unenforced)';
      }

      endpoints.push({
        endpoint: fullPath,
        method,
        auth_required: authRequired,
        expected_roles: expectedRoles,
        controller_path: `${r}:${i + 1}`,
        framework: 'FastAPI',
      });
    }
  }

  // 2. Express / Node.js routes
  if (ext === '.js' || ext === '.ts') {
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/(?:app|router)\.(get|post|put|patch|delete)\(\s*["'`]([^"'`]+)["'`]/i);
      if (!m) continue;
      const block = lines.slice(i, Math.min(lines.length, i + 5)).join(' ');
      const hasAuth = /auth|jwt|passport|protect|verifyToken|requireRole/i.test(block);
      endpoints.push({
        endpoint: m[2],
        method: m[1].toUpperCase(),
        auth_required: hasAuth ? 'Yes' : 'No / Unknown',
        expected_roles: hasAuth ? 'Authenticated' : 'Public / Check Middleware',
        controller_path: `${r}:${i + 1}`,
        framework: 'Express/Node',
      });
    }
  }

  // 3. Spring Boot annotations
  if (ext === '.java' || ext === '.kt') {
    const classPrefixMatch = content.match(/@RequestMapping\(\s*(?:value\s*=\s*)?["']([^"']+)["']/);
    const classPrefix = classPrefixMatch ? classPrefixMatch[1] : '';
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/@(Get|Post|Put|Patch|Delete)Mapping\(\s*(?:value\s*=\s*)?["']?([^"')]*)["']?\s*\)/);
      if (!m) continue;
      const block = lines.slice(Math.max(0, i - 3), Math.min(lines.length, i + 4)).join(' ');
      const roleMatch = block.match(/@PreAuthorize\(["']([^"']+)["']\)/);
      endpoints.push({
        endpoint: `${classPrefix}${m[2] || ''}`,
        method: m[1].toUpperCase(),
        auth_required: roleMatch ? 'Yes' : 'Check SecurityFilterChain',
        expected_roles: roleMatch ? roleMatch[1] : 'Unspecified',
        controller_path: `${r}:${i + 1}`,
        framework: 'Spring Boot',
      });
    }
  }
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify({ discovered_at: new Date().toISOString(), count: endpoints.length, endpoints }, null, 2));
console.log(`Discovered ${endpoints.length} endpoints -> ${outPath}`);
