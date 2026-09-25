import { PrismaClient, Role, AuditAction } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding VeriCred development database...');

  // Hash shared default dev password
  const defaultPassword = 'Password123!';
  const passwordHash = await bcrypt.hash(defaultPassword, 10);

  // 1. Seed Super Admin
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@vericred.org' },
    update: {},
    create: {
      email: 'admin@vericred.org',
      passwordHash,
      firstName: 'System',
      lastName: 'SuperAdmin',
      role: Role.SUPER_ADMIN,
      isActive: true,
    },
  });
  console.log(`- Created Super Admin: ${superAdmin.email}`);

  // 2. Seed Institution 1: FUTA
  const futa = await prisma.institution.upsert({
    where: { code: 'FUTA' },
    update: {},
    create: {
      name: 'Federal University of Technology, Akure',
      code: 'FUTA',
      issuerAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', // Hardhat Signer #1
      website: 'https://futa.edu.ng',
      isActive: true,
    },
  });
  console.log(`- Created Institution: ${futa.name} (${futa.code})`);

  // FUTA Admin
  const futaAdmin = await prisma.user.upsert({
    where: { email: 'admin@futa.edu.ng' },
    update: {},
    create: {
      email: 'admin@futa.edu.ng',
      passwordHash,
      firstName: 'FUTA',
      lastName: 'Admin',
      role: Role.INSTITUTION_ADMIN,
      institutionId: futa.id,
      isActive: true,
    },
  });

  // FUTA Issuer (Academic Registrar)
  const futaIssuer = await prisma.user.upsert({
    where: { email: 'registrar@futa.edu.ng' },
    update: {},
    create: {
      email: 'registrar@futa.edu.ng',
      passwordHash,
      firstName: 'FUTA',
      lastName: 'Registrar',
      role: Role.ISSUER,
      institutionId: futa.id,
      walletAddress: futa.issuerAddress,
      isActive: true,
    },
  });

  // FUTA Student
  const futaStudent = await prisma.user.upsert({
    where: { email: 'chinedu@futa.edu.ng' },
    update: {},
    create: {
      email: 'chinedu@futa.edu.ng',
      passwordHash,
      firstName: 'Chinedu',
      lastName: 'Adeleke',
      role: Role.STUDENT,
      matricNumber: 'CSC/2021/1042',
      institutionId: futa.id,
      isActive: true,
    },
  });
  console.log(`- Seeded FUTA Staff and Student (${futaStudent.email})`);

  // 3. Seed Institution 2: UNILAG (for cross-institution boundaries testing)
  const unilag = await prisma.institution.upsert({
    where: { code: 'UNILAG' },
    update: {},
    create: {
      name: 'University of Lagos',
      code: 'UNILAG',
      issuerAddress: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', // Hardhat Signer #2
      website: 'https://unilag.edu.ng',
      isActive: true,
    },
  });
  console.log(`- Created Institution: ${unilag.name} (${unilag.code})`);

  // UNILAG Admin
  const unilagAdmin = await prisma.user.upsert({
    where: { email: 'admin@unilag.edu.ng' },
    update: {},
    create: {
      email: 'admin@unilag.edu.ng',
      passwordHash,
      firstName: 'UNILAG',
      lastName: 'Admin',
      role: Role.INSTITUTION_ADMIN,
      institutionId: unilag.id,
      isActive: true,
    },
  });

  // UNILAG Issuer
  const unilagIssuer = await prisma.user.upsert({
    where: { email: 'exams@unilag.edu.ng' },
    update: {},
    create: {
      email: 'exams@unilag.edu.ng',
      passwordHash,
      firstName: 'UNILAG',
      lastName: 'ExamsOfficer',
      role: Role.ISSUER,
      institutionId: unilag.id,
      walletAddress: unilag.issuerAddress,
      isActive: true,
    },
  });

  // UNILAG Student
  const unilagStudent = await prisma.user.upsert({
    where: { email: 'amina@unilag.edu.ng' },
    update: {},
    create: {
      email: 'amina@unilag.edu.ng',
      passwordHash,
      firstName: 'Amina',
      lastName: 'Bello',
      role: Role.STUDENT,
      matricNumber: 'ECN/2020/2091',
      institutionId: unilag.id,
      isActive: true,
    },
  });
  console.log(`- Seeded UNILAG Staff and Student (${unilagStudent.email})`);

  // Log system initialization in AuditLog
  await prisma.auditLog.create({
    data: {
      action: AuditAction.INSTITUTION_CREATED,
      details: {
        message: 'Development database seeded with initial institutions and test accounts',
      },
    },
  });

  console.log('Seeding finished successfully.');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
