const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Testing DB connection...');
    const result = await prisma.$queryRaw`SELECT 1`;
    console.log('DB Connection Successful:', result);
    process.exit(0);
  } catch (err) {
    console.error('DB Connection Failed:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
