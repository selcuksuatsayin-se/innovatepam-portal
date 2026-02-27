import { PrismaClient, Role } from '@prisma/client';

import { hashPassword } from '../lib/auth/password';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await hashPassword('password123');

  const admin = await prisma.user.upsert({
    where: { email: 'admin@innovatepam.com' },
    update: {
      fullName: 'Demo Admin',
      role: Role.ADMIN,
      isActive: true,
      passwordHash,
    },
    create: {
      email: 'admin@innovatepam.com',
      fullName: 'Demo Admin',
      role: Role.ADMIN,
      isActive: true,
      passwordHash,
    },
  });

  const submitter = await prisma.user.upsert({
    where: { email: 'submitter@innovatepam.com' },
    update: {
      fullName: 'Demo Submitter',
      role: Role.SUBMITTER,
      isActive: true,
      passwordHash,
    },
    create: {
      email: 'submitter@innovatepam.com',
      fullName: 'Demo Submitter',
      role: Role.SUBMITTER,
      isActive: true,
      passwordHash,
    },
  });

  console.log('Seed complete.');
  console.log(`Admin: ${admin.email} (${admin.role})`);
  console.log(`Submitter: ${submitter.email} (${submitter.role})`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
