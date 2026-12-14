// server/src/index.js
import app from './app.js';
import { config } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/prisma.js';

const start = async () => {
  await connectDatabase();

  const server = app.listen(config.port, () => {
    // eslint-disable-next-line no-console
    console.log(`🚀  API listening on http://localhost:${config.port} [${config.nodeEnv}]`);
  });

  const shutdown = async (signal) => {
    // eslint-disable-next-line no-console
    console.log(`\n${signal} received — shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    // Force-kill if graceful shutdown hangs (bad connection, stuck query).
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  process.on('unhandledRejection', (reason) => {
    // eslint-disable-next-line no-console
    console.error('💥  Unhandled rejection:', reason);
    throw reason;
  });
};

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('❌  Failed to start server:', err);
  process.exit(1);
});