import { PrismaClient, Role, AuditAction } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding VeriCred development database...');

  const saltRounds = 10; // Fast for seeding
  const defaultSuperAdminPassword = await bcrypt.hash('SuperAdmin123!', saltRounds);
  const defaultAdminPassword = await bcrypt.hash('AdminPass123!', saltRounds);
  const defaultIssuerPassword = await bcrypt.hash('IssuerPass123!', saltRounds);
  const defaultStudentPassword = await bcrypt.hash('StudentPass123!', saltRounds);

  // 1. Super Admin
  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@vericred.gov.ng' },
    update: {},
    create: {
      email: 'superadmin@vericred.gov.ng',
      passwordHash: defaultSuperAdminPassword,
      firstName: 'System',
      lastName: 'Administrator',
      role: Role.SUPER_ADMIN,
      isActive: true,
    },
  });

  // 2. Institution 1: FUTA
  const futa = await prisma.institution.upsert({
    where: { code: 'FUTA' },
    update: {},
    create: {
      name: 'Federal University of Technology, Akure',
      code: 'FUTA',
      issuerAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', // Hardhat #1
      website: 'https://futa.edu.ng',
      isActive: true,
    },
  });

  // FUTA Users
  const futaAdmin = await prisma.user.upsert({
    where: { email: 'admin@futa.edu.ng' },
    update: {},
    create: {
      email: 'admin@futa.edu.ng',
      passwordHash: defaultAdminPassword,
      firstName: 'Tunde',
      lastName: 'Ojo',
      role: Role.INSTITUTION_ADMIN,
      institutionId: futa.id,
      isActive: true,
    },
  });

  const futaIssuer = await prisma.user.upsert({
    where: { email: 'examsofficer@futa.edu.ng' },
    update: {},
    create: {
      email: 'examsofficer@futa.edu.ng',
      passwordHash: defaultIssuerPassword,
      firstName: 'Bolanle',
      lastName: 'Balogun',
      role: Role.ISSUER,
      institutionId: futa.id,
      isActive: true,
    },
  });

  const futaStudent = await prisma.user.upsert({
    where: { email: 'chinedu.adeleke@student.futa.edu.ng' },
    update: {},
    create: {
      email: 'chinedu.adeleke@student.futa.edu.ng',
      passwordHash: defaultStudentPassword,
      firstName: 'Chinedu',
      lastName: 'Adeleke',
      role: Role.STUDENT,
      matricNumber: 'CSC/2021/1042',
      institutionId: futa.id,
      isActive: true,
    },
  });

  // 3. Institution 2: UNILAG (for cross-institution boundary testing)
  const unilag = await prisma.institution.upsert({
    where: { code: 'UNILAG' },
    update: {},
    create: {
      name: 'University of Lagos',
      code: 'UNILAG',
      issuerAddress: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', // Hardhat #2
      website: 'https://unilag.edu.ng',
      isActive: true,
    },
  });

  const unilagAdmin = await prisma.user.upsert({
    where: { email: 'admin@unilag.edu.ng' },
    update: {},
    create: {
      email: 'admin@unilag.edu.ng',
      passwordHash: defaultAdminPassword,
      firstName: 'Folashade',
      lastName: 'Ogunsola',
      role: Role.INSTITUTION_ADMIN,
      institutionId: unilag.id,
      isActive: true,
    },
  });

  const unilagIssuer = await prisma.user.upsert({
    where: { email: 'registrar@unilag.edu.ng' },
    update: {},
    create: {
      email: 'registrar@unilag.edu.ng',
      passwordHash: defaultIssuerPassword,
      firstName: 'Kayode',
      lastName: 'Alabi',
      role: Role.ISSUER,
      institutionId: unilag.id,
      isActive: true,
    },
  });

  const unilagStudent = await prisma.user.upsert({
    where: { email: 'aisha.bello@student.unilag.edu.ng' },
    update: {},
    create: {
      email: 'aisha.bello@student.unilag.edu.ng',
      passwordHash: defaultStudentPassword,
      firstName: 'Aisha',
      lastName: 'Bello',
      role: Role.STUDENT,
      matricNumber: 'ENG/2020/0551',
      institutionId: unilag.id,
      isActive: true,
    },
  });

  // 4. Seed Audit Trail
  await prisma.auditLog.createMany({
    data: [
      {
        action: AuditAction.USER_CREATED,
        performedById: superAdmin.id,
        details: { description: 'System seed initialization: Super Admin created' },
      },
      {
        action: AuditAction.INSTITUTION_CREATED,
        performedById: superAdmin.id,
        institutionId: futa.id,
        details: { code: 'FUTA', name: futa.name },
      },
      {
        action: AuditAction.INSTITUTION_CREATED,
        performedById: superAdmin.id,
        institutionId: unilag.id,
        details: { code: 'UNILAG', name: unilag.name },
      },
    ],
  });

  console.log('Seed completed successfully!');
  console.log('--- Development Accounts ---');
  console.log('SUPER_ADMIN: superadmin@vericred.gov.ng (SuperAdmin123!)');
  console.log('FUTA ADMIN: admin@futa.edu.ng (AdminPass123!)');
  console.log('FUTA ISSUER: examsofficer@futa.edu.ng (IssuerPass123!)');
  console.log('FUTA STUDENT: chinedu.adeleke@student.futa.edu.ng (StudentPass123!)');
  console.log('UNILAG ADMIN: admin@unilag.edu.ng (AdminPass123!)');
  console.log('UNILAG ISSUER: registrar@unilag.edu.ng (IssuerPass123!)');
  console.log('UNILAG STUDENT: aisha.bello@student.unilag.edu.ng (StudentPass123!)');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
