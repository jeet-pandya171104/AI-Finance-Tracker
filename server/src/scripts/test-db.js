import {
  prisma,
  connectDatabase,
  disconnectDatabase,
} from '../config/prisma.js';

const run = async () => {
  await connectDatabase();

  try {
    const [userCount, categoryCount] = await Promise.all([
      prisma.user.count(),
      prisma.category.count(),
    ]);

    console.log(`📊  users: ${userCount}, categories: ${categoryCount}`);
  } finally {
    await disconnectDatabase();
  }
};

run().catch((err) => {
  console.error('Database smoke test failed:', err);
  process.exitCode = 1;
});
