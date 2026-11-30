import bcrypt from 'bcryptjs';
import { prisma } from './prisma.js';

async function main() {
  const passwordHash = await bcrypt.hash('admin123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@propdealer.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@propdealer.com',
      passwordHash,
      role: 'Admin',
    },
  });

  const agent = await prisma.user.upsert({
    where: { email: 'agent@propdealer.com' },
    update: {},
    create: {
      name: 'Agent User',
      email: 'agent@propdealer.com',
      passwordHash,
      role: 'Agent',
    },
  });

  console.log('Seed completed successfully:');
  console.log({ admin: admin.email, agent: agent.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

