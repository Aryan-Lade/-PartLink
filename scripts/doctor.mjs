import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('=== PartLink Doctor ===');
  console.log('Node:', process.version);

  try {
    const sellers = await prisma.seller.count();
    const catalog = await prisma.partCatalog.count();
    const inventory = await prisma.inventoryItem.count();
    const requests = await prisma.partRequest.count();
    console.log('DB reachable: YES');
    console.log(`Seed counts -> sellers: ${sellers}, catalog: ${catalog}, inventory: ${inventory}, requests: ${requests}`);
  } catch (err) {
    console.error('DB reachable: NO', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
