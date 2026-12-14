// server/src/config/prisma.js
import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { config } from './env.js';

// In dev, nodemon re-imports modules on every file change.
// Without this global cache, each reload would spawn a new
// PrismaClient with its own connection pool, and MySQL would
// eventually refuse new connections ("too many connections").
const globalForPrisma = globalThis;
const databaseUrl = new URL(config.databaseUrl);
const isLoopbackDatabase = ['localhost', '127.0.0.1', '[::1]'].includes(
  databaseUrl.hostname.toLowerCase()
);
const adapter = new PrismaMariaDb({
  host: databaseUrl.hostname,
  port: Number(databaseUrl.port || 3306),
  user: decodeURIComponent(databaseUrl.username),
  password: decodeURIComponent(databaseUrl.password),
  database: decodeURIComponent(databaseUrl.pathname.replace(/^\/+/, '')),
  connectionLimit: 5,
  // Local MySQL 8 installations commonly require RSA key retrieval for
  // caching_sha2_password when the connection is not using TLS.
  allowPublicKeyRetrieval: isLoopbackDatabase,
});

const createClient = () =>
  new PrismaClient({
    adapter,
    log: config.isDev ? ['warn', 'error'] : ['error'],
    errorFormat: config.isDev ? 'pretty' : 'minimal',
  });

export const prisma = globalForPrisma.__prisma ?? createClient();

if (!config.isProd) {
  globalForPrisma.__prisma = prisma;
}

// ─── Graceful shutdown ────────────────────────────────────────
// Ensures in-flight queries finish and sockets close cleanly
// when the process receives SIGINT/SIGTERM (Ctrl+C, Docker stop,
// Kubernetes pod eviction, etc.).
export const connectDatabase = async () => {
  try {
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    // eslint-disable-next-line no-console
    console.log('✅  Database connected via Prisma');
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('❌  Database connection failed:', err.message);
    process.exit(1);
  }
};

export const disconnectDatabase = async () => {
  await prisma.$disconnect();
  // eslint-disable-next-line no-console
  console.log('🔌  Database disconnected');
};