// Override for Prisma types until client is properly regenerated
declare global {
  namespace PrismaJson {}
}

// Extend Subject type to include soft-delete fields
declare global {
  namespace Prisma {
    interface SubjectArgs {
      select?: {
        isActive?: boolean;
        deletedAt?: boolean;
        deletionReason?: boolean;
      } & any;
    }
  }
}

// Extend Section type
declare global {
  namespace Prisma {
    interface SectionArgs {
      select?: {
        isActive?: boolean;
        deletedAt?: boolean;
        deletionReason?: boolean;
      } & any;
    }
  }
}

// Extend Department type
declare global {
  namespace Prisma {
    interface DepartmentArgs {
      select?: {
        isActive?: boolean;
        deletedAt?: boolean;
        deletionReason?: boolean;
      } & any;
    }
  }
}

// Extend StudentProfile type
declare global {
  namespace Prisma {
    interface StudentProfileArgs {
      select?: {
        isActive?: boolean;
        deletedAt?: boolean;
        deletionReason?: boolean;
      } & any;
    }
  }
}

export {};
