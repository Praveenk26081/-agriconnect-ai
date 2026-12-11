#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

/**
 * Framework-agnostic backend stack detector.
 * Scans the repository for manifests, frameworks, databases, auth mechanisms, and Docker configs.
 * Usage: node scripts/security/detect_stack.mjs [rootDir] [outPath]
 */

const rootDir = path.resolve(process.argv[2] || process.cwd());
const outPath = path.resolve(process.argv[3] || path.join(rootDir, 'Vulnerability Test Results', '.scan', 'stack.json'));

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
    if (entry.isDirectory()) {
      walkFiles(full, results);
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function readSafe(filePath, maxBytes = 262144) {
  try {
    const stat = fs.statSync(filePath);
    if (stat.size > maxBytes) return '';
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return '';
  }
}

const files = walkFiles(rootDir);
const rel = (p) => path.relative(rootDir, p).replace(/\\/g, '/');

const manifests = [];
const frameworks = new Set();
const languages = new Set();
const databases = new Set();
const authMechanisms = new Set();
const thirdParty = new Set();
const dockerFiles = [];
const envFiles = [];
const sqlFiles = [];
const backendRoots = new Set();

for (const file of files) {
  const r = rel(file);
  const base = path.basename(file);
  const ext = path.extname(file).toLowerCase();

  if (base === 'Dockerfile' || base.startsWith('docker-compose')) dockerFiles.push(r);
  if (base === '.env' || base.startsWith('.env.')) envFiles.push(r);
  if (ext === '.sql') sqlFiles.push(r);

  if (base === 'requirements.txt' || base === 'pyproject.toml' || base === 'Pipfile') {
    manifests.push({ type: 'python', path: r });
    languages.add('Python');
    backendRoots.add(path.dirname(r) || '.');
    const txt = readSafe(file).toLowerCase();
    if (txt.includes('fastapi')) frameworks.add('FastAPI');
    if (txt.includes('django')) frameworks.add('Django');
    if (txt.includes('flask')) frameworks.add('Flask');
    if (txt.includes('sqlalchemy')) databases.add('SQLAlchemy ORM');
    if (txt.includes('supabase')) { databases.add('Supabase / PostgreSQL'); thirdParty.add('Supabase'); }
    if (txt.includes('psycopg')) databases.add('PostgreSQL (psycopg)');
    if (txt.includes('pymongo')) databases.add('MongoDB');
    if (txt.includes('python-jose') || txt.includes('pyjwt')) authMechanisms.add('JWT (python-jose / PyJWT)');
    if (txt.includes('passlib') || txt.includes('bcrypt')) authMechanisms.add('Password Hashing (passlib/bcrypt)');
    if (txt.includes('opencv') || txt.includes('pillow')) thirdParty.add('OpenCV / Pillow Image Pipeline');
  }

  if (base === 'package.json') {
    const txt = readSafe(file);
    try {
      const pkg = JSON.parse(txt);
      const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
      const depKeys = Object.keys(deps).map((k) => k.toLowerCase());
      const isBackend = depKeys.some((k) =>
        ['express', '@nestjs/core', 'fastify', 'koa', 'hapi', 'apollo-server', 'prisma', 'mongoose', 'pg'].includes(k)
      );
      if (isBackend) {
        manifests.push({ type: 'node', path: r });
        languages.add('JavaScript / TypeScript');
        backendRoots.add(path.dirname(r) || '.');
        if (depKeys.includes('express')) frameworks.add('Express');
        if (depKeys.includes('@nestjs/core')) frameworks.add('NestJS');
        if (depKeys.includes('fastify')) frameworks.add('Fastify');
        if (depKeys.includes('prisma') || depKeys.includes('@prisma/client')) databases.add('Prisma ORM');
        if (depKeys.includes('mongoose')) databases.add('MongoDB (Mongoose)');
        if (depKeys.includes('pg') || depKeys.includes('typeorm')) databases.add('PostgreSQL');
        if (depKeys.includes('jsonwebtoken') || depKeys.includes('passport')) authMechanisms.add('JWT / Passport');
      }
    } catch {
      // ignore invalid JSON
    }
  }

  if (base === 'pom.xml' || base === 'build.gradle' || base === 'build.gradle.kts') {
    manifests.push({ type: 'java', path: r });
    languages.add('Java / Kotlin');
    backendRoots.add(path.dirname(r) || '.');
    const txt = readSafe(file);
    if (txt.includes('spring-boot')) frameworks.add('Spring Boot');
    if (txt.includes('spring-security')) authMechanisms.add('Spring Security');
    if (txt.includes('spring-boot-starter-data-jpa')) databases.add('JPA / Hibernate');
  }

  if (base === 'go.mod') {
    manifests.push({ type: 'go', path: r });
    languages.add('Go');
    backendRoots.add(path.dirname(r) || '.');
    const txt = readSafe(file);
    if (txt.includes('gin-gonic/gin')) frameworks.add('Gin');
    if (txt.includes('labstack/echo')) frameworks.add('Echo');
    if (txt.includes('gofiber/fiber')) frameworks.add('Fiber');
    if (txt.includes('gorm.io')) databases.add('GORM');
  }

  if (ext === '.csproj') {
    manifests.push({ type: 'dotnet', path: r });
    languages.add('C# / .NET');
    backendRoots.add(path.dirname(r) || '.');
    const txt = readSafe(file);
    if (txt.includes('Microsoft.AspNetCore')) frameworks.add('ASP.NET Core');
    if (txt.includes('EntityFrameworkCore')) databases.add('Entity Framework Core');
  }

  if (base === 'composer.json') {
    manifests.push({ type: 'php', path: r });
    languages.add('PHP');
    const txt = readSafe(file);
    if (txt.includes('laravel/framework')) frameworks.add('Laravel');
  }

  if (base === 'Gemfile') {
    manifests.push({ type: 'ruby', path: r });
    languages.add('Ruby');
    const txt = readSafe(file);
    if (txt.includes('rails')) frameworks.add('Ruby on Rails');
  }
}

for (const sql of sqlFiles) {
  const txt = readSafe(path.join(rootDir, sql));
  if (/ENABLE ROW LEVEL SECURITY/i.test(txt)) {
    authMechanisms.add('PostgreSQL Row Level Security (RLS)');
  }
  if (/CREATE TABLE/i.test(txt)) {
    databases.add('PostgreSQL');
  }
}

const result = {
  scanned_at: new Date().toISOString(),
  root_dir: rootDir,
  languages: [...languages],
  frameworks: [...frameworks],
  databases: [...databases],
  auth_mechanisms: [...authMechanisms],
  third_party_integrations: [...thirdParty],
  backend_roots: [...backendRoots],
  manifests,
  docker_files: dockerFiles,
  env_files: envFiles,
  sql_files: sqlFiles,
  primary_ecosystem: manifests[0]?.type || (languages.has('Python') ? 'python' : 'unknown'),
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(result, null, 2));
console.log(`Detected stack: languages=${result.languages.join(', ') || 'none'} frameworks=${result.frameworks.join(', ') || 'none'}`);
