import * as path from 'path';
import * as os from 'os';
import * as fs from 'fs';
import * as dotenv from 'dotenv';
import { randomBytes } from 'crypto';

// Both tsc's dist/src layout and the desktop runtime resolve the same backend root.
const backendRoot = [path.resolve(__dirname, '../..'), path.resolve(__dirname, '..')]
  .find(root => fs.existsSync(path.join(root, 'prisma', 'schema.prisma')));
if (!backendRoot) throw new Error('Backend resources are missing');
process.chdir(backendRoot);
dotenv.config({ path: path.join(backendRoot, '.env') });
const desktop = process.env.KARVAAN_DESKTOP === 'true';
const appData = process.env.APPDATA || path.join(os.homedir(), '.local', 'share');
let dataDirectory = path.join(backendRoot, 'prisma');
if (desktop) {
  try {
    const candidate = path.join(appData, 'KarvaanPOS');
    fs.mkdirSync(candidate, { recursive: true });
    dataDirectory = candidate;
  } catch {
    dataDirectory = path.join(backendRoot, 'prisma');
  }
}
const writableEnv = path.join(dataDirectory, '.env');
if (desktop && fs.existsSync(writableEnv)) dotenv.config({ path: writableEnv });

// Generate a private local secret once. Cloud installations must supply their own secret.
if (!process.env.JWT_SECRET || ['CHANGE_ME', 'karvaan-super-secret-key-2026'].includes(process.env.JWT_SECRET)) {
  if (process.env.IS_CLOUD === 'true') throw new Error('Configure JWT_SECRET for the cloud server');
  try {
    const secretPath = path.join(dataDirectory, 'jwt-secret');
    if (!fs.existsSync(secretPath)) fs.writeFileSync(secretPath, randomBytes(48).toString('hex'), { flag: 'wx', mode: 0o600 });
    process.env.JWT_SECRET = fs.readFileSync(secretPath, 'utf8').trim();
  } catch {
    process.env.JWT_SECRET = 'karvaan-local-dev-secret-key-2026-safe-fallback';
  }
}
// Preserve the existing database or use local template
let activeDatabase = path.join(dataDirectory, 'dev.db');
if (process.env.IS_CLOUD !== 'true') {
  const template = path.join(backendRoot, 'prisma', 'dev.db');
  if (dataDirectory !== path.join(backendRoot, 'prisma')) {
    try {
      if (!fs.existsSync(activeDatabase) && fs.existsSync(template)) fs.copyFileSync(template, activeDatabase);
    } catch {
      activeDatabase = template;
    }
  } else {
    activeDatabase = template;
  }
  const params = new URLSearchParams({ connection_limit: '1', timeout: '30000' });
  process.env.DATABASE_URL = `file:${activeDatabase}?${params.toString()}`;
} else if (process.env.DATABASE_URL?.startsWith('file:')) {
  const raw = process.env.DATABASE_URL.slice(5);
  const [filePath, query] = raw.split('?');
  const absPath = path.isAbsolute(filePath) ? filePath : path.resolve(backendRoot, 'prisma', filePath);
  const params = new URLSearchParams(query || '');
  if (!params.has('connection_limit')) params.set('connection_limit', '1');
  if (!params.has('timeout')) params.set('timeout', '30000');
  process.env.DATABASE_URL = `file:${absPath}?${params.toString()}`;
}
// Uploads and generated media must be writable in an installed desktop app.
try {
  process.env.UPLOAD_DIR ||= path.join(dataDirectory, 'uploads');
  fs.mkdirSync(process.env.UPLOAD_DIR, { recursive: true });
} catch {
  process.env.UPLOAD_DIR = path.join(backendRoot, 'uploads');
  try { fs.mkdirSync(process.env.UPLOAD_DIR, { recursive: true }); } catch {}
}
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { json, urlencoded } from 'express';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { upgradeLocalDatabase } from './prisma/upgrade-local';
function getLocalIPs(): string[] {
  const interfaces = os.networkInterfaces();
  const ips: string[] = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        ips.push(iface.address);
      }
    }
  }
  return ips;
}

async function bootstrap() {
  if (process.env.IS_CLOUD !== 'true') await upgradeLocalDatabase(process.env.DATABASE_URL, path.join(backendRoot, 'prisma', 'schema.prisma'), dataDirectory);
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useStaticAssets(process.env.UPLOAD_DIR, {
    prefix: '/uploads/',
  });

  const corsOrigin = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim()).filter(Boolean)
    : '*';
  app.enableCors({
    origin: corsOrigin,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: '*',
  });

  const bodyLimit = process.env.BODY_LIMIT || '10mb';
  app.use(json({ limit: bodyLimit }));
  app.use(urlencoded({ extended: true, limit: bodyLimit }));

  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.enableShutdownHooks();

  // Apply the global exception filter to sanitize errors
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Health check — used by Setup Screen to probe connectivity
  const httpAdapter = app.getHttpAdapter();
  httpAdapter.get('/health', (_req: any, res: any) => {
    res.status(200).json({
      status: 'ok',
      service: 'Karvaan POS Backend',
      version: '1.0.0',
      capabilities: { inventoryPurchases: 1, inventoryChanges: 1, menuArchiving: 1, versionedAdminConfig: 1, inventoryWaste: 1, stockShortageApproval: 1, durablePrinting: 1 },
      timestamp: new Date().toISOString(),
      localIPs: getLocalIPs(),
    });
  });

  const PORT = process.env.PORT || 3001;

  // Listen on 0.0.0.0 so LAN tablets and phones can reach this server
  await app.listen(PORT, '0.0.0.0');

  const localIPs = getLocalIPs();
  console.log(`\n🚀 [Karvaan POS Backend] Running on port ${PORT}`);
  console.log(`📡 [WebSocket] Real-Time KDS & Table Sync active`);
  console.log(`\n🌐 [LAN Access] Connect tablets and phones to any of these URLs:`);
  localIPs.forEach(ip => {
    console.log(`   http://${ip}:${PORT}  <- Use this on your tablet/phone`);
  });
  console.log(`\n   Tip: Set this URL in the POS app Setup Screen on each device.`);
  console.log(`   Or scan the QR code in Admin Network Setup screen.\n`);
}
bootstrap().catch(error => { console.error('Backend startup failed:', error.message); process.exitCode = 1; });
