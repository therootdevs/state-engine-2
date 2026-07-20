import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const defaultPlan = process.env.SAAS_PLAN || 'growth';

  const companies = await prisma.company.findMany({
    select: {
      id: true,
      companyCode: true,
      isActive: true,
    },
    orderBy: { createdAt: 'asc' },
  });

  let createdSubscriptions = 0;
  let createdLifecycleEvents = 0;
  let createdModules = 0;

  for (const company of companies) {
    const existingSubscription = await (
      prisma as any
    ).tenantSubscription.findUnique({
      where: { companyId: company.id },
      select: { id: true },
    });

    if (!existingSubscription) {
      createdSubscriptions += 1;
      if (!dryRun) {
        await (prisma as any).tenantSubscription.create({
          data: {
            id: uuidv4(),
            companyId: company.id,
            planCode: defaultPlan,
            status: company.isActive ? 'ACTIVE' : 'SUSPENDED',
            moduleEntitlements: {
              admissions: true,
              attendance: true,
              finance: true,
              exams: true,
              notifications: true,
              workflows: true,
            },
          },
        });
      }
    }

    const moduleKeys = [
      'admissions',
      'attendance',
      'finance',
      'exams',
      'notifications',
      'workflows',
      'students',
      'employees',
    ];

    for (const key of moduleKeys) {
      const existingModule = await (prisma as any).tenantModule.findUnique({
        where: {
          companyId_moduleKey: {
            companyId: company.id,
            moduleKey: key,
          },
        },
        select: { id: true },
      });

      if (!existingModule) {
        createdModules += 1;
        if (!dryRun) {
          await (prisma as any).tenantModule.create({
            data: {
              id: uuidv4(),
              companyId: company.id,
              moduleKey: key,
              isEnabled: true,
              metadata: { backfilled: true },
            },
          });
        }
      }
    }

    const existingEvent = await (prisma as any).tenantLifecycleEvent.findFirst({
      where: {
        companyId: company.id,
        eventType: 'BACKFILLED_PLATFORM_GOVERNANCE',
      },
      select: { id: true },
    });

    if (!existingEvent) {
      createdLifecycleEvents += 1;
      if (!dryRun) {
        await (prisma as any).tenantLifecycleEvent.create({
          data: {
            id: uuidv4(),
            companyId: company.id,
            eventType: 'BACKFILLED_PLATFORM_GOVERNANCE',
            payload: {
              companyCode: company.companyCode,
              backfilledAt: new Date().toISOString(),
            },
          },
        });
      }
    }
  }

  console.log(
    JSON.stringify(
      {
        dryRun,
        organizationsScanned: companies.length,
        createdSubscriptions,
        createdModules,
        createdLifecycleEvents,
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error('Backfill failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
