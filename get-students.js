const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const students = await prisma.user.findMany({
    where: { studentProfile: { isNot: null } },
    include: { studentProfile: true },
  });
  students.forEach((s) => {
    console.log('Student Profile ID:', s.studentProfile.id);
    console.log('Email:', s.email);
  });
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
