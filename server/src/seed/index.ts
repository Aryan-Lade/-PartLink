import 'dotenv/config';
import { prisma } from '../db';
import { hashPassword } from '../services/auth';
import { loadEquivalents } from '../services/matching/equivalents';
import { seedSellers } from './sellers';
import { seedCatalog } from './catalog';
import { seedMessyInventory } from './messyInventory';
import { seedHistory } from './history';

async function main() {
  console.log('Seeding PartLink database...');

  // Idempotent reset in dependency order
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rating.deleteMany();
  await prisma.delivery.deleteMany();
  await prisma.requestEvent.deleteMany();
  await prisma.requestOffer.deleteMany();
  await prisma.partRequest.deleteMany();
  await prisma.inventoryItem.deleteMany();
  await prisma.equivalentPart.deleteMany();
  await prisma.partCatalog.deleteMany();
  await prisma.seller.deleteMany();

  const sellers = await seedSellers();
  console.log(`Seeded ${sellers.length} sellers`);

  const catalog = await seedCatalog();
  console.log(`Seeded ${catalog.length} catalog parts & equivalents`);

  await loadEquivalents();
  await seedMessyInventory(sellers, catalog);
  const invCount = await prisma.inventoryItem.count();
  console.log(`Seeded ${invCount} cleaned inventory items`);

  await seedHistory(sellers, catalog);
  const reqCount = await prisma.partRequest.count();
  console.log(`Seeded ${reqCount} historical & active requests`);

  const demoPasswordHash = hashPassword('PartLink@2027');
  await prisma.user.createMany({
    data: [
      {
        name: 'Rajesh Sharma',
        email: 'sharma@partlink.demo',
        passwordHash: demoPasswordHash,
        company: 'Sharma Auto Components',
        role: 'BUYER',
        sellerId: 'seller-sharma-auto',
      },
      {
        name: 'Vikram Deshmukh',
        email: 'butibori@partlink.demo',
        passwordHash: demoPasswordHash,
        company: 'Butibori Precision Gears',
        role: 'SELLER',
        sellerId: 'seller-butibori-factory',
      },
    ],
  });
  console.log('Seeded 2 demo user accounts (password: PartLink@2027)');

  console.log('Seed complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
