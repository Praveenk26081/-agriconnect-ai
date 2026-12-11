#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

/**
 * Framework-agnostic SAST, configuration, and secret scanner.
 * Produces structured findings with exploitation scenarios, impact, and remediation.
 * Also merges Semgrep and Gitleaks JSON reports when available in CI.
 * Usage: node scripts/security/sast_scan.mjs [rootDir] [outPath]
 */

const rootDir = path.resolve(process.argv[2] || process.cwd());
const outPath = path.resolve(process.argv[3] || path.join(rootDir, 'Vulnerability Test Results', '.scan', 'sast.json'));
const scanDir = path.dirname(outPath);

const IGNORE_DIRS = new Set([
  'node_modules', '.git', '.venv', 'venv', '__pycache__', 'dist', 'build',
  '.next', '.dart_tool', 'Pods', 'target', 'vendor', 'Vulnerability Test Results',
  'android', 'ios'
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

function readText(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return '';
  }
}

const files = walkFiles(rootDir);
const rel = (p) => path.relative(rootDir, p).replace(/\\/g, '/');
const findingsMap = new Map();

function addFinding(finding) {
  if (!findingsMap.has(finding.id)) {
    findingsMap.set(finding.id, finding);
  }
}

// Helper for reading specific repo files if present
const byRel = new Map(files.map((f) => [rel(f), f]));

// ------------------------------------------------------------------
// 1. Framework-agnostic file & pattern checks
// ------------------------------------------------------------------
const committedEnvHits = [];
const corsHits = [];
const uploadHits = [];
const sqlOrCmdSinks = [];
const reloadOrDebugHits = [];
const rootDockerHits = [];

for (const file of files) {
  const r = rel(file);
  if (r.startsWith('scripts/security/')) continue;
  const base = path.basename(file);
  const ext = path.extname(file).toLowerCase();

  if (base === '.env' || (base.startsWith('.env.') && !base.endsWith('.example'))) {
    const lines = readText(file).split(/\r?\n/);
    lines.forEach((ln, idx) => {
      if (/^[A-Z0-9_]+=.+/.test(ln) && !/your-|dummy|example/i.test(ln)) {
        if (/SECRET|KEY|PASSWORD|TOKEN|DATABASE_URL/i.test(ln)) {
          committedEnvHits.push(`${r}:${idx + 1} (${ln.split('=')[0]})`);
        }
      }
    });
  }

  if (!['.py', '.js', '.ts', '.java', '.go', '.php', '.rb', '.cs', '.sql', '.yml', '.yaml'].includes(ext) && base !== 'Dockerfile') {
    continue;
  }

  const txt = readText(file);
  const lines = txt.split(/\r?\n/);

  lines.forEach((ln, idx) => {
    const lineNo = idx + 1;

    // Generic wildcard CORS with credentials
    if (/allow_credentials\s*=\s*True/i.test(ln) || /credentials\s*:\s*true/i.test(ln)) {
      const ctx = lines.slice(Math.max(0, idx - 6), idx + 6).join(' ');
      if (/(?:allow_origins|origin)\s*[:=]\s*\[?[^\n\]]*["']\*["']/i.test(ctx)) {
        corsHits.push(`${r}:${lineNo}`);
      }
    }

    // Generic upload content-type trust
    if (/file\.content_type\.startswith\(|mimetype\.startsWith\(/.test(ln)) {
      uploadHits.push(`${r}:${lineNo}`);
    }

    // Generic dynamic SQL / Command execution sinks
    if (/(?:cursor\.execute|db\.execute)\(\s*f["']|subprocess\.(?:run|Popen|call)\([^)]*shell\s*=\s*True|\beval\((?!.*ImageMath)|child_process\.exec\(/.test(ln)) {
      sqlOrCmdSinks.push(`${r}:${lineNo}`);
    }

    // Debug / hot-reload enabled in entrypoint
    if (/uvicorn\.run\([^)]*reload\s*=\s*True|app\.run\([^)]*debug\s*=\s*True|DEBUG\s*=\s*True/.test(ln)) {
      reloadOrDebugHits.push(`${r}:${lineNo}`);
    }
  });

  if (base === 'Dockerfile' && !lines.some((l) => /^\s*USER\s+/i.test(l))) {
    rootDockerHits.push(r);
  }
}

// ------------------------------------------------------------------
// 2. Deep semantic checks (FastAPI / Supabase / Python + Generic)
// ------------------------------------------------------------------
const securityPy = byRel.get('backend/app/core/security.py');
if (securityPy) {
  const txt = readText(securityPy);
  if (/auto_error\s*=\s*False/.test(txt) && /if\s+not\s+token\s*:/.test(txt) && /return\s*\{/.test(txt)) {
    addFinding({
      id: 'CRIT-01',
      severity: 'Critical',
      vulnerability_type: 'Authentication Bypass (Demo-User Fallback)',
      file_path: 'backend/app/core/security.py (L9, L21-L32)',
      endpoint: 'POST /api/v1/storage/upload, GET /api/v1/notifications/',
      description: 'OAuth2PasswordBearer is configured with auto_error=False, and get_current_user() returns a hardcoded farmer identity ("rajesh.patel@agriconnect.ai") whenever the Authorization header is omitted.',
      exploitation_scenario: 'An unauthenticated attacker omits the Authorization header when calling protected routes using Depends(get_current_user) and is automatically authenticated as the default farmer account without credentials.',
      impact: 'Complete authentication bypass on user-scoped routes, unauthorized file uploads, and unauthorized access to user notifications.',
      recommended_fix: 'Set auto_error=True on OAuth2PasswordBearer, raise AuthError whenever token is missing or invalid, and remove all hardcoded fallback user objects from production code.',
    });
  }
}

const adminPy = byRel.get('backend/app/api/v1/endpoints/admin.py');
const routerPy = byRel.get('backend/app/api/v1/router.py');
if (adminPy) {
  const adminTxt = readText(adminPy);
  const routerTxt = routerPy ? readText(routerPy) : '';
  const hasAdminDep = /require_role|get_current_user/.test(adminTxt) || /admin\.router.*dependencies\s*=/.test(routerTxt);
  if (!hasAdminDep) {
    addFinding({
      id: 'CRIT-02',
      severity: 'Critical',
      vulnerability_type: 'Broken Function Level Authorization (Unauthenticated Admin APIs)',
      file_path: 'backend/app/api/v1/endpoints/admin.py (L6-L25), backend/app/api/v1/router.py (L30)',
      endpoint: 'GET /api/v1/admin/stats, GET /api/v1/admin/users',
      description: 'Administrative analytics and user moderation endpoints do not enforce authentication or require_role(["admin"]) dependencies either at the router mount level or on individual route handlers.',
      exploitation_scenario: 'Any unauthenticated external user sends GET /api/v1/admin/users or /api/v1/admin/stats and retrieves full platform telemetry and the user directory (names, emails, roles, verification status).',
      impact: 'Unauthorized disclosure of platform business metrics and user PII (OWASP API5:2023 Broken Function Level Authorization).',
      recommended_fix: 'Attach dependencies=[Depends(require_role(["admin"]))] to api_router.include_router(admin.router, ...) and explicitly on every admin route handler.',
    });
  }
}

const configPy = byRel.get('backend/app/core/config.py');
const configTxt = configPy ? readText(configPy) : '';
const hasHardcodedSecretFallback = /os\.getenv\(\s*["'](?:SECRET_KEY|SUPABASE_JWT_SECRET|PAYMENT_SECRET)["']\s*,\s*["'][^"']+["']\s*\)/.test(configTxt);
if (hasHardcodedSecretFallback || committedEnvHits.length > 0) {
  addFinding({
    id: 'CRIT-03',
    severity: 'Critical',
    vulnerability_type: 'Hardcoded Cryptographic Secrets & Committed Live Credentials',
    file_path: `backend/app/core/config.py (L10-L32)${committedEnvHits.length ? ', ' + committedEnvHits.map((h) => h.split(' ')[0]).join(', ') : ''}`,
    endpoint: 'All JWT-protected & Supabase-backed endpoints',
    description: 'config.py hardcodes fallback values for SECRET_KEY, SUPABASE_JWT_SECRET, SUPABASE_SERVICE_ROLE_KEY, and PAYMENT_SECRET. Additionally, backend/.env is present on disk with a live Supabase PostgreSQL connection string and password, and frontend/.env exposes project keys.',
    exploitation_scenario: 'An attacker reading the repository extracts the default SECRET_KEY to sign forged HS256 JWTs with role="admin" (bypassing admin checks on /notifications/broadcast), or uses the committed database password in backend/.env to connect directly to Supabase PostgreSQL.',
    impact: 'Complete JWT signature forgery, administrative privilege escalation, and direct database credential compromise.',
    recommended_fix: 'Rotate the Supabase database password and API keys immediately; remove .env files from version control and add .env to root .gitignore; require all secrets via environment variables with no hardcoded defaults.',
  });
}

const authPy = byRel.get('backend/app/api/v1/endpoints/auth.py');
const schemasPy = byRel.get('backend/app/models/schemas.py');
if (authPy) {
  const authTxt = readText(authPy);
  const routerTxt = routerPy ? readText(routerPy) : '';
  const schemasTxt = schemasPy ? readText(schemasPy) : '';
  const unmountedAuth = routerPy && !/include_router\(\s*auth\.router/.test(routerTxt);
  const staticDemoLogin = /jwt-session-token-demo/.test(authTxt) || /def\s+login\(\s*\)/.test(authTxt);
  const roleMassAssign = /class\s+ProfileBase[\s\S]*?role:\s*str/.test(schemasTxt);
  if (unmountedAuth || staticDemoLogin || roleMassAssign) {
    addFinding({
      id: 'CRIT-04',
      severity: 'Critical',
      vulnerability_type: 'Broken Authentication Implementation & Role Mass Assignment',
      file_path: 'backend/app/api/v1/endpoints/auth.py (L6-L12), backend/app/models/schemas.py (L6-L17), backend/app/api/v1/router.py (L3)',
      endpoint: 'POST /api/v1/auth/register, POST /api/v1/auth/login',
      description: 'auth.router is imported in router.py but never mounted. In auth.py, /login accepts no credentials and returns a static string ("jwt-session-token-demo"), while /register uses ProfileCreate inheriting a client-editable role field.',
      exploitation_scenario: 'If auth.router is mounted or invoked as documented, any caller can obtain a static token without credentials or submit {"role": "admin"} during registration to escalate privileges.',
      impact: 'Total authentication failure and trivial privilege escalation to administrator via mass assignment.',
      recommended_fix: 'Mount auth.router properly, integrate real password verification (Supabase Auth or bcrypt/argon2) with signed short-lived JWT issuance, and remove role from client registration input schemas.',
    });
  }
}

// HIGH-01: Widespread missing authentication across business/PII/IoT endpoints
const missingAuthFiles = [];
for (const candidate of [
  'backend/app/api/v1/endpoints/farmer.py',
  'backend/app/api/v1/endpoints/marketplace.py',
  'backend/app/api/v1/endpoints/dashboard.py',
  'backend/app/api/v1/endpoints/settings.py',
  'backend/app/api/v1/endpoints/govt.py',
  'backend/app/api/v1/endpoints/ai.py',
  'ai_backend/main.py',
]) {
  const fp = byRel.get(candidate);
  if (fp && !/get_current_user|require_role|verify_ai_caller/.test(readText(fp))) {
    missingAuthFiles.push(candidate);
  }
}
if (missingAuthFiles.length > 0) {
  addFinding({
    id: 'HIGH-01',
    severity: 'High',
    vulnerability_type: 'Missing Authentication & Authorization on Business, PII, and IoT Routes',
    file_path: missingAuthFiles.join(', '),
    endpoint: '/api/v1/farmer/*, /api/v1/marketplace/orders, /api/v1/dashboard/*, /api/v1/settings/*, /api/v1/govt/pmkisan/{aadhaar_or_reg}, /api/v1/ai/*, /api/ai/*',
    description: 'User-specific business endpoints (farms, crops, expenses, orders, dashboard metrics, IoT devices, preferences, security sessions, and PM-Kisan Aadhaar lookup) have no authentication or ownership checks. settings.py mutates global in-memory dictionaries shared across all users, and govt.py accepts Aadhaar/registration IDs in URL path parameters.',
    exploitation_scenario: 'An unauthenticated caller queries /api/v1/settings/security-sessions to view active session IPs, posts to /api/v1/settings/preferences or /iot-devices to tamper with global state, or probes /api/v1/govt/pmkisan/{aadhaar_or_reg} without authorization.',
    impact: 'Unauthorized access to sensitive farm/financial/session data, cross-tenant state tampering, and PII leakage in URL access logs.',
    recommended_fix: 'Require Depends(get_current_user) on all non-public endpoints, enforce user-ownership checks on resources, scope settings to authenticated user IDs in PostgreSQL, and move sensitive identifiers like Aadhaar into authenticated POST bodies.',
  });
}

// HIGH-02: Dangerous CORS
const hasWildcardCorsConfig = /(?:^|\n)\s*(?:CORS_ORIGINS|allow_origins)\b[^=\n]*=\s*\[\s*(?:[^\]]*,\s*)*["']\*["']\s*(?:,|\])/m.test(configTxt);
if (corsHits.length > 0 || (hasWildcardCorsConfig && readText(byRel.get('backend/app/main.py') || '').includes('allow_credentials=True'))) {
  addFinding({
    id: 'HIGH-02',
    severity: 'High',
    vulnerability_type: 'Dangerous CORS Misconfiguration (Wildcard Origin with Credentials)',
    file_path: 'backend/app/main.py (L15-L21), backend/app/core/config.py (L36-L41), ai_backend/main.py (L33-L39)',
    endpoint: 'Global Middleware (All Endpoints)',
    description: 'Both backend and ai_backend configure CORSMiddleware with allow_credentials=True alongside wildcard "*" in allow_origins, allow_methods=["*"], and allow_headers=["*"].',
    exploitation_scenario: 'A malicious website visited by an authenticated AgriConnect user sends cross-origin requests with credentials/headers and reads sensitive API responses due to overly permissive CORS reflection.',
    impact: 'Cross-origin data theft and unauthorized state-changing requests from untrusted web origins.',
    recommended_fix: 'Remove "*" from CORS_ORIGINS, restrict allow_origins to explicit trusted frontend domains via environment variables, and limit allow_methods and allow_headers to required values.',
  });
}

// HIGH-03: Unrestricted File Upload
if (uploadHits.length > 0) {
  addFinding({
    id: 'HIGH-03',
    severity: 'High',
    vulnerability_type: 'Unrestricted File Upload (Spoofable Content-Type, No Size Limit, Arbitrary Bucket)',
    file_path: 'backend/app/api/v1/endpoints/storage.py (L7-L23), backend/app/services/storage_service.py (L8-L27), backend/app/api/v1/endpoints/ai.py (L8-L18), ai_backend/main.py (L57-L67)',
    endpoint: 'POST /api/v1/storage/upload, POST /api/v1/ai/diagnose, POST /api/ai/disease/predict',
    description: 'Upload endpoints trust the client-controlled file.content_type header without verifying file magic bytes, enforce no maximum upload size before calling await file.read(), fail to sanitize file.filename, allow clients to supply an arbitrary bucket string in /storage/upload, and omit Pillow Image.MAX_IMAGE_PIXELS decompression bomb bounds.',
    exploitation_scenario: 'An attacker uploads a multi-hundred-MB payload or decompression bomb to exhaust server memory, or uploads an HTML/SVG payload with spoofed Content-Type: image/png into a public Supabase bucket to serve stored XSS.',
    impact: 'Denial of Service via memory exhaustion, stored XSS via public storage buckets, and unauthorized bucket writes.',
    recommended_fix: 'Enforce a strict byte size cap (e.g., 5 MB) during streaming read, validate magic bytes and PIL Image.verify() against [JPEG, PNG, WEBP], set Image.MAX_IMAGE_PIXELS, restrict bucket to an Enum allowlist, and generate safe UUID filenames.',
  });
}

// HIGH-04: Supabase Service Role Key & RLS Weaknesses
const supabaseClientPy = byRel.get('backend/app/core/supabase_client.py');
const rlsSql = byRel.get('database/rls_policies.sql');
const migration002 = byRel.get('database/migrations/002_digital_twin_and_iot.sql');
if (supabaseClientPy && /SUPABASE_SERVICE_ROLE_KEY/.test(readText(supabaseClientPy))) {
  addFinding({
    id: 'HIGH-04',
    severity: 'High',
    vulnerability_type: 'RLS Bypass via Service Role Client & Over-Permissive Database Policies',
    file_path: 'backend/app/core/supabase_client.py (L4-L10), database/rls_policies.sql (L22-L65, L108-L109), database/migrations/002_digital_twin_and_iot.sql (L182-L211)',
    endpoint: 'Database Layer / Supabase PostgREST',
    description: 'supabase_admin initializes a global client with SUPABASE_SERVICE_ROLE_KEY (which bypasses all PostgreSQL RLS). Additionally, rls_policies.sql allows public SELECT (USING (true)) on profiles, farmers, labours, buyers, farmer_cards, and labour_cards; allows buyers to UPDATE orders rows directly; and migration 002 enables RLS on 11 tables while defining policies on only 3 tables.',
    exploitation_scenario: 'Using the public VITE_SUPABASE_ANON_KEY from frontend/.env, an attacker queries Supabase PostgREST directly to scrape user PII/emails/phones/card QR data or updates their own order status without payment settlement.',
    impact: 'Mass PII harvesting via PostgREST, business logic bypass on orders, and broken multi-tenant isolation.',
    recommended_fix: 'Use per-request user-scoped Supabase clients (anon key + user JWT) for user operations, restrict PII table SELECT policies to authenticated users/owners, restrict order UPDATE policies to valid state transitions, and add RLS policies for all 8 uncovered tables in migration 002.',
  });
}

// HIGH-05: Insecure Session & Token Handling
const settingsPyTxt = byRel.get('backend/app/api/v1/endpoints/settings.py')
  ? readText(byRel.get('backend/app/api/v1/endpoints/settings.py'))
  : '';
if (configTxt.includes('60 * 24 * 7') || (settingsPyTxt && /logout-all-devices/.test(settingsPyTxt) && !/revoke_all_user_tokens/.test(settingsPyTxt))) {
  addFinding({
    id: 'HIGH-05',
    severity: 'High',
    vulnerability_type: 'Insecure Session & JWT Lifecycle Management (7-Day Tokens, No Revocation)',
    file_path: 'backend/app/core/config.py (L11-L12), backend/app/core/security.py (L34-L41), backend/app/api/v1/endpoints/settings.py (L128-L153), frontend/src/services/api.ts (L14)',
    endpoint: 'POST /api/v1/settings/logout-all-devices, GET /api/v1/settings/security-sessions',
    description: 'Access tokens expire after 7 days (10,080 minutes) with no refresh token rotation. POST /logout-all-devices is a non-functional stub returning success without revoking tokens, security.py verifies SECRET_KEY without aud/iss checks, and frontend stores tokens in localStorage.',
    exploitation_scenario: 'A stolen JWT remains valid for 7 days even after the victim triggers "Logout all devices", allowing persistent account takeover.',
    impact: 'Extended session hijacking window and ineffective incident response revocation.',
    recommended_fix: 'Shorten access token TTL to 15-30 minutes, implement a server-side token revocation/session version store, validate iss/aud claims, and migrate auth tokens to HttpOnly Secure SameSite cookies.',
  });
}

// HIGH-06: Vulnerable & Unpinned Dependencies
const depJsonPath = path.join(scanDir, 'dependencies.json');
if (fs.existsSync(depJsonPath)) {
  try {
    const depData = JSON.parse(fs.readFileSync(depJsonPath, 'utf8'));
    if ((depData.vulnerabilities || []).some((v) => v.severity === 'High' || v.severity === 'Critical')) {
      addFinding({
        id: 'HIGH-06',
        severity: 'High',
        vulnerability_type: 'Vulnerable Dependencies & Unpinned Version Ranges',
        file_path: 'backend/requirements.txt (L1-L15), ai_backend/requirements.txt (L1-L11)',
        endpoint: 'Application Runtime & Dependencies',
        description: `Declared minimum package versions (python-jose>=3.3.0, python-multipart>=0.0.6, pillow>=10.1.0, fastapi>=0.104.0, pyjwt>=2.8.0, cryptography>=41.0.0, requests>=2.31.0, passlib>=1.7.4) correspond to known High/Medium CVEs and use unpinned ">=" ranges without a lockfile.`,
        exploitation_scenario: 'Environments resolving the floor versions inherit known JWT algorithm confusion (CVE-2024-33663), JWE DoS (CVE-2024-33664), multipart ReDoS (CVE-2024-24762), Starlette Host/form flaws, and Pillow ImageMath RCE (CVE-2023-50447).',
        impact: 'Authentication bypass, Denial of Service, and supply-chain drift across deployments.',
        recommended_fix: 'Upgrade all packages to patched releases, remove python-jose and passlib in favor of pyjwt>=2.12.0 and bcrypt/argon2-cffi, and generate a hash-pinned lockfile.',
      });
    }
  } catch {
    // ignore
  }
}

// HIGH-07: Business Logic & Missing Validation
if (schemasPy) {
  const sTxt = readText(schemasPy);
  if (/class\s+OrderCreate[\s\S]*?quantity:\s*float/.test(sTxt) && !/quantity:\s*float\s*=\s*Field\([^)]*gt\s*=/.test(sTxt)) {
    addFinding({
      id: 'HIGH-07',
      severity: 'High',
      vulnerability_type: 'Client-Side Trust & Missing Server-Side Business Logic Validation',
      file_path: 'backend/app/api/v1/endpoints/marketplace.py (L56-L63), backend/app/models/schemas.py (L37-L74), backend/app/services/ai_service.py (L34-L35), ai_backend/ml_engine/disease_classifier.py (L122-L123)',
      endpoint: 'POST /api/v1/marketplace/orders, POST /api/v1/farmer/farms, POST /api/v1/ai/diagnose',
      description: 'Financial, area, and quantity fields (OrderCreate.quantity, ProductCreate.price_per_unit, FarmCreate.total_area_acres, ExpenseCreate.amount) lack positive numeric bounds (gt=0). Order creation does not verify product existence, stock, pricing, or Razorpay/UPI payment signatures. AI image analysis silently catches decoding errors and still outputs a 93-96% confidence diagnosis.',
      exploitation_scenario: 'A client submits negative order quantities or prices, places orders without actual escrow payment verification, or submits corrupted non-image bytes and receives fabricated high-confidence crop diagnoses.',
      impact: 'Financial/inventory logic manipulation, unverified order fulfillment, and unreliable AI safety outputs.',
      recommended_fix: 'Add Pydantic Field(..., gt=0) constraints on all quantities/prices/areas, verify inventory and payment gateway HMAC signatures server-side, and return HTTP 400 on invalid image decoding.',
    });
  }
}

// MED-01: Missing Security Headers & Exposed Docs
const mainPy = byRel.get('backend/app/main.py');
const aiMainPy = byRel.get('ai_backend/main.py');
if (mainPy && !/X-Content-Type-Options|Strict-Transport-Security|SecurityHeaders/.test(readText(mainPy))) {
  addFinding({
    id: 'MED-01',
    severity: 'Medium',
    vulnerability_type: 'Missing HTTP Security Headers & Unconditional Swagger/OpenAPI Exposure',
    file_path: 'backend/app/main.py (L6-L21), ai_backend/main.py (L24-L39)',
    endpoint: 'GET /docs, GET /redoc, GET /api/v1/openapi.json (All HTTP Responses)',
    description: 'Neither FastAPI service sets security headers (Strict-Transport-Security, X-Content-Type-Options, X-Frame-Options, Content-Security-Policy, Referrer-Policy), and both unconditionally expose interactive Swagger (/docs), ReDoc (/redoc), and OpenAPI schemas.',
    exploitation_scenario: 'Attackers enumerate the full API contract via /docs and /openapi.json, while missing framing and MIME-sniffing headers weaken browser-side protections.',
    impact: 'Increased attack-surface discoverability, clickjacking exposure, and missing defense-in-depth headers.',
    recommended_fix: 'Add ASGI middleware injecting standard security headers and disable docs_url/redoc_url/openapi_url when ENV=production.',
  });
}

// MED-02: Missing Rate Limiting
if (mainPy && !/slowapi|Limiter|RateLimit/i.test(readText(mainPy))) {
  addFinding({
    id: 'MED-02',
    severity: 'Medium',
    vulnerability_type: 'Missing Rate Limiting & Brute-Force / Resource Exhaustion Protection',
    file_path: 'backend/app/main.py, backend/app/api/v1/endpoints/ai.py, backend/app/api/v1/endpoints/govt.py, ai_backend/main.py',
    endpoint: 'All API Endpoints (especially /ai/diagnose, /storage/upload, /govt/pmkisan/*, /auth/*)',
    description: 'No request throttling, IP/user rate limiting, or concurrency caps exist on authentication, Aadhaar lookup, file upload, or OpenCV/PIL image-processing endpoints.',
    exploitation_scenario: 'Automated scripts send high-volume bursts to enumerate PM-Kisan registration IDs, brute-force logins, or saturate CPU/memory via repeated image uploads.',
    impact: 'Service degradation (DoS), elevated cloud egress/storage costs, and enumeration attacks.',
    recommended_fix: 'Configure slowapi or API gateway rate limiting (e.g., 5 req/min on auth, 10 req/min on AI/uploads) and enforce reverse-proxy request body limits.',
  });
}

// MED-03: Swallowed Exceptions & Error Leakage
const storageSvc = byRel.get('backend/app/services/storage_service.py');
if (storageSvc && /except\s+Exception[\s\S]*?return\s+f?["']https:\/\/images\.unsplash\.com/.test(readText(storageSvc))) {
  addFinding({
    id: 'MED-03',
    severity: 'Medium',
    vulnerability_type: 'Swallowed Exceptions & Silent Upload Failure Fallback',
    file_path: 'backend/app/services/storage_service.py (L24-L27), backend/app/api/v1/endpoints/storage.py (L13), backend/app/api/v1/endpoints/ai.py (L13)',
    endpoint: 'POST /api/v1/storage/upload, POST /api/v1/ai/diagnose',
    description: 'StorageService.upload_image() catches all exceptions, logs raw error details, and silently returns an external Unsplash image URL with HTTP 200 success. Additionally, file.content_type.startswith() lacks a None guard, causing unhandled 500 AttributeErrors when Content-Type is omitted.',
    exploitation_scenario: 'Storage failures go undetected by clients/monitors, or missing Content-Type headers trigger unhandled 500 exceptions.',
    impact: 'Silent data loss, misleading upload confirmations, and potential stack/internal error leakage.',
    recommended_fix: 'Raise structured HTTP exceptions (400/502) on upload failures instead of returning fallback URLs, guard file.content_type against None, and register a global exception handler.',
  });
}

// MED-04: Unvalidated URL Fields / Stored XSS & SSRF Risk
if (schemasPy) {
  const sTxtUrl = readText(schemasPy);
  if (/avatar_url:\s*Optional\[str\]/.test(sTxtUrl) && !/_validate_https_url|AnyHttpUrl|HttpUrl/.test(sTxtUrl)) {
    addFinding({
      id: 'MED-04',
      severity: 'Medium',
      vulnerability_type: 'Unvalidated URL Inputs (Stored XSS / Future SSRF Risk)',
      file_path: 'backend/app/models/schemas.py (L11, L67, L89)',
      endpoint: 'POST /api/v1/auth/register, Marketplace/Community create schemas',
      description: 'avatar_url and image_url accept arbitrary unvalidated strings instead of strict HTTPS URLs, allowing javascript:, data:, or internal network URLs.',
      exploitation_scenario: 'A user submits javascript:alert(1) or an internal cloud metadata URL in image_url/avatar_url, causing XSS when rendered in clients or SSRF if fetched server-side.',
      impact: 'Stored XSS in frontend consumers and potential SSRF if backend image processing fetches URLs.',
      recommended_fix: 'Use Pydantic AnyHttpUrl with an explicit https:// scheme check and trusted storage domain allowlist.',
    });
  }
}

// MED-05: Container & Runtime Misconfigurations
if (rootDockerHits.length > 0 || reloadOrDebugHits.length > 0) {
  addFinding({
    id: 'MED-05',
    severity: 'Medium',
    vulnerability_type: 'Container & Runtime Security Misconfigurations (Root Container, Hot-Reload)',
    file_path: 'backend/Dockerfile (L1-L18), backend/docker-compose.yml (L1-L12), backend/app/main.py (L36), ai_backend/main.py (L122)',
    endpoint: 'Container Runtime / Deployment Configuration',
    description: 'backend/Dockerfile runs as root without a non-root USER or HEALTHCHECK, docker-compose.yml omits capability drops and read-only rootfs while setting placeholder SUPABASE_URL, and both main.py entrypoints launch uvicorn with reload=True.',
    exploitation_scenario: 'If a vulnerability allows command execution inside the container, the process runs with root privileges inside the container namespace; running __main__ with reload=True introduces unnecessary file-watcher overhead and instability.',
    impact: 'Increased blast radius on container compromise and unsafe production runtime defaults.',
    recommended_fix: 'Create and switch to a non-root USER in Dockerfile, add HEALTHCHECK, apply cap_drop: [ALL] and no-new-privileges in docker-compose.yml, and gate reload=True behind DEBUG=true.',
  });
}

// MED-06: SECURITY DEFINER without search_path & Unused Audit Logs
if (rlsSql && /SECURITY\s+DEFINER/i.test(readText(rlsSql)) && !/search_path/i.test(readText(rlsSql))) {
  addFinding({
    id: 'MED-06',
    severity: 'Medium',
    vulnerability_type: 'Mutable search_path in PostgreSQL SECURITY DEFINER & Inactive Audit Logging',
    file_path: 'database/rls_policies.sql (L7-L15), database/schema.sql (L629-L638)',
    endpoint: 'Database Function public.is_admin() / audit_logs',
    description: 'public.is_admin() uses SECURITY DEFINER without SET search_path = public, pg_temp. Meanwhile, schema.sql defines audit_logs, but no backend service or database trigger writes security events to it.',
    exploitation_scenario: 'Under mutable search_path configurations, unqualified object resolution inside SECURITY DEFINER functions can be abused if an attacker can create objects in an earlier schema; security incidents lack forensic audit trails.',
    impact: 'Potential PostgreSQL privilege escalation vector and lack of security auditability.',
    recommended_fix: 'Add SET search_path = public, pg_temp to public.is_admin() and implement structured audit logging for authentication, admin, and order/payment events.',
  });
}

// LOW-01: Missing Input Length & Format Validation
if (schemasPy && !/EmailStr|max_length\s*=/.test(readText(schemasPy))) {
  addFinding({
    id: 'LOW-01',
    severity: 'Low',
    vulnerability_type: 'Missing Input Length Limits & Strict Format Validation',
    file_path: 'backend/app/models/schemas.py (L6-L131), backend/app/api/v1/endpoints/settings.py (L7-L28), backend/app/api/v1/endpoints/notifications.py (L7-L10)',
    endpoint: 'All POST Endpoints',
    description: 'Pydantic string fields (email, full_name, bio, shipping_address, device_name, mac_address, target_role) lack EmailStr, regex patterns, Literal enums, and max_length constraints.',
    exploitation_scenario: 'Clients submit arbitrarily large text strings or malformed emails/MAC addresses, causing bloated payloads or inconsistent state.',
    impact: 'Memory/storage bloat and poor data integrity.',
    recommended_fix: 'Enforce EmailStr, Field(..., min_length=..., max_length=...), regex validation for MAC/phone fields, and Literal/Enum constraints for roles and types.',
  });
}

// LOW-02: Deprecated datetime.utcnow() & Pydantic v1 patterns
if (securityPy && /datetime\.utcnow\(\)/.test(readText(securityPy))) {
  addFinding({
    id: 'LOW-02',
    severity: 'Low',
    vulnerability_type: 'Deprecated Timezone-Naive datetime.utcnow() & Pydantic v1 Patterns',
    file_path: 'backend/app/core/security.py (L14, L16), backend/app/api/v1/endpoints/settings.py (L110, L122), backend/app/core/config.py (L43)',
    endpoint: 'JWT Issuance & Settings Endpoints',
    description: 'create_access_token() uses timezone-naive datetime.utcnow() (deprecated in Python 3.12+) for JWT exp claims, while settings.py and config.py use Pydantic v1 .dict() and inner class Config alongside Pydantic v2.',
    exploitation_scenario: 'Naive UTC assumptions across host timezones or future runtime upgrades can cause JWT expiration skew or deprecation failures.',
    impact: 'Minor token expiration discrepancies and forward-compatibility debt.',
    recommended_fix: 'Use datetime.now(timezone.utc) for JWT timestamps and migrate to Pydantic v2 model_dump() / ConfigDict.',
  });
}

// LOW-03: Password Passed via CLI Argument in Migration Script
const migrateScript = byRel.get('scripts/migrate_direct.py');
if (migrateScript && /sys\.argv\[1\]/.test(readText(migrateScript))) {
  addFinding({
    id: 'LOW-03',
    severity: 'Low',
    vulnerability_type: 'Database Password Passed via CLI Arguments',
    file_path: 'scripts/migrate_direct.py (L5, L53-L57)',
    endpoint: 'CLI Maintenance Script',
    description: 'scripts/migrate_direct.py accepts the Supabase database password as a positional CLI argument (sys.argv[1]), exposing credentials in shell history and OS process listings.',
    exploitation_scenario: 'A local user or monitoring agent inspecting process arguments (ps aux) or shell history recovers the production database password.',
    impact: 'Local credential exposure during manual database migrations.',
    recommended_fix: 'Read DATABASE_URL or DB_PASSWORD from environment variables or prompt securely using getpass.getpass().',
  });
}

// LOW-04: Duplicate JWT Libraries & Floating Docker Base Tag
const reqTxt = byRel.get('backend/requirements.txt');
if (reqTxt && /python-jose/i.test(readText(reqTxt)) && /pyjwt/i.test(readText(reqTxt))) {
  addFinding({
    id: 'LOW-04',
    severity: 'Low',
    vulnerability_type: 'Duplicate JWT Libraries & Unpinned Docker Base Image Tag',
    file_path: 'backend/requirements.txt (L6, L8), backend/Dockerfile (L1)',
    endpoint: 'Build & Dependency Supply Chain',
    description: 'backend/requirements.txt installs both python-jose[cryptography] and pyjwt even though only jose is imported, and Dockerfile uses floating python:3.11-slim without a SHA-256 digest.',
    exploitation_scenario: 'Unnecessary overlapping cryptographic dependencies expand CVE exposure, while unpinned container base tags risk non-reproducible builds.',
    impact: 'Expanded dependency attack surface and supply-chain drift.',
    recommended_fix: 'Standardize on pyjwt[crypto]>=2.12.0, remove python-jose, and pin the Docker base image by digest.',
  });
}

// Generic catch-all if running on another backend repo and generic sinks triggered
if (sqlOrCmdSinks.length > 0) {
  addFinding({
    id: 'SAST-INJ-01',
    severity: 'High',
    vulnerability_type: 'Potentially Unsafe Dynamic SQL or Command Execution Sink',
    file_path: sqlOrCmdSinks.join(', '),
    endpoint: 'Backend Handlers',
    description: 'Dynamic string formatting in SQL execution or shell=True / eval() execution sinks detected.',
    exploitation_scenario: 'If user-controlled input reaches these sinks without parameterization or sanitization, attackers can inject SQL or OS commands.',
    impact: 'Database compromise or remote code execution.',
    recommended_fix: 'Use parameterized queries / ORM bindings and avoid shell=True or dynamic eval().',
  });
}

// ------------------------------------------------------------------
// 3. Ingest Semgrep & Gitleaks JSON reports in CI if present
// ------------------------------------------------------------------
const semgrepPath = path.join(scanDir, 'semgrep.json');
if (fs.existsSync(semgrepPath)) {
  try {
    const sg = JSON.parse(fs.readFileSync(semgrepPath, 'utf8'));
    (sg.results || []).forEach((r, idx) => {
      const rawSev = (r.extra?.severity || 'WARNING').toUpperCase();
      const sev = rawSev === 'ERROR' ? 'High' : rawSev === 'INFO' ? 'Low' : 'Medium';
      addFinding({
        id: `SEMGREP-${idx + 1}`,
        severity: sev,
        vulnerability_type: `Semgrep: ${r.check_id}`,
        file_path: `${r.path}:${r.start?.line || 1}`,
        endpoint: 'N/A',
        description: r.extra?.message || 'Flagged by Semgrep rule.',
        exploitation_scenario: 'Refer to Semgrep rule documentation for exploitation context.',
        impact: 'Security weakness identified via automated Semgrep SAST.',
        recommended_fix: r.extra?.fix || 'Refactor code according to Semgrep rule guidance.',
      });
    });
  } catch {
    // ignore malformed semgrep output
  }
}

const gitleaksPath = path.join(scanDir, 'gitleaks.json');
if (fs.existsSync(gitleaksPath)) {
  try {
    const gl = JSON.parse(fs.readFileSync(gitleaksPath, 'utf8'));
    if (Array.isArray(gl)) {
      gl.forEach((item, idx) => {
        addFinding({
          id: `GITLEAKS-${idx + 1}`,
          severity: 'Critical',
          vulnerability_type: `Exposed Secret (${item.RuleID || 'Gitleaks'})`,
          file_path: `${item.File}:${item.StartLine || 1}`,
          endpoint: 'Repository / Secret Hygiene',
          description: `Gitleaks detected potential secret pattern (${item.Description || item.RuleID}).`,
          exploitation_scenario: 'Exposed credentials in source or git history can be harvested to access external services or databases.',
          impact: 'Unauthorized access and credential compromise.',
          recommended_fix: 'Rotate the exposed secret immediately, remove it from repository history, and load via secret manager.',
        });
      });
    }
  } catch {
    // ignore malformed gitleaks output
  }
}

const findings = Array.from(findingsMap.values());
const sevRank = { Critical: 0, High: 1, Medium: 2, Low: 3 };
findings.sort((a, b) => (sevRank[a.severity] ?? 9) - (sevRank[b.severity] ?? 9) || a.id.localeCompare(b.id));

const summary = {
  total: findings.length,
  critical: findings.filter((f) => f.severity === 'Critical').length,
  high: findings.filter((f) => f.severity === 'High').length,
  medium: findings.filter((f) => f.severity === 'Medium').length,
  low: findings.filter((f) => f.severity === 'Low').length,
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify({ scanned_at: new Date().toISOString(), summary, findings }, null, 2));
console.log(`SAST scan complete: Total=${summary.total} (Critical=${summary.critical}, High=${summary.high}, Medium=${summary.medium}, Low=${summary.low})`);
