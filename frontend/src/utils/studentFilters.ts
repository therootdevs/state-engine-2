import { StudentFilterOptions, Student, FilterState } from '../types/student';
// Type definitions for filter function parameters
type StudentEnrollment = any;

/**
 * Apply multiple filters to students list
 */
export function applyStudentFilters(
  students: Student[],
  filters: FilterState,
): Student[] {
  return students.filter((student) => {
    // Department filter
    if (filters.department) {
      const hasDept = student.enrollments?.some(
        (e: StudentEnrollment) =>
          e.section?.department?.id === filters.department,
      );
      if (!hasDept) return false;
    }

    // Section filter
    if (filters.section) {
      const hasSection = student.enrollments?.some(
        (e: StudentEnrollment) => e.section?.id === filters.section,
      );
      if (!hasSection) return false;
    }

    // Status filter
    if (filters.status) {
      const isActive = student.isActive ?? true;
      if (filters.status === 'active' && !isActive) return false;
      if (filters.status === 'inactive' && isActive) return false;
    }

    // Admission year filter
    if (filters.admissionYear) {
      const year = new Date(student.admissionDate).getFullYear();
      if (year !== parseInt(filters.admissionYear)) return false;
    }

    // Search query (name, email, registration number)
    if (filters.search) {
      const query = filters.search.toLowerCase();
      const userRef = student.user || {
        firstName: '',
        lastName: '',
        email: '',
      };
      const matchesName = `${userRef.firstName} ${userRef.lastName}`
        .toLowerCase()
        .includes(query);
      const matchesEmail = (userRef.email || '').toLowerCase().includes(query);
      const matchesRegNo = student.registrationNo.toLowerCase().includes(query);

      if (!matchesName && !matchesEmail && !matchesRegNo) return false;
    }

    return true;
  });
}

/**
 * Get available filter options from students list
 */
export function getFilterOptions(students: Student[]): StudentFilterOptions {
  const departments = new Map<string, string>();
  const sections = new Map<string, string>();
  const years = new Set<number>();

  students.forEach((student) => {
    student.enrollments?.forEach((enrollment: StudentEnrollment) => {
      if (enrollment.section?.department) {
        departments.set(
          enrollment.section.department.id,
          enrollment.section.department.name,
        );
      }
      if (enrollment.section) {
        sections.set(enrollment.section.id, enrollment.section.name);
      }
    });

    years.add(new Date(student.admissionDate).getFullYear());
  });

  return {
    departments: Array.from(departments).map(([id, name]) => ({ id, name })),
    sections: Array.from(sections).map(([id, name]) => ({ id, name })),
    admissionYears: Array.from(years).sort().reverse(),
  };
}

/**
 * Sort students by various criteria
 */
export function sortStudents(
  students: Student[],
  sortBy: 'name' | 'rollNumber' | 'registrationNo' | 'admissionDate',
  order: 'asc' | 'desc' = 'asc',
): Student[] {
  const sorted = [...students];

  sorted.sort((a, b) => {
    let compareValue = 0;

    switch (sortBy) {
      case 'name':
        compareValue = `${a.user.firstName} ${a.user.lastName}`.localeCompare(
          `${b.user.firstName} ${b.user.lastName}`,
        );
        break;
      case 'rollNumber':
        compareValue = a.rollNumber - b.rollNumber;
        break;
      case 'registrationNo':
        compareValue = a.registrationNo.localeCompare(b.registrationNo);
        break;
      case 'admissionDate':
        compareValue =
          new Date(a.admissionDate).getTime() -
          new Date(b.admissionDate).getTime();
        break;
    }

    return order === 'asc' ? compareValue : -compareValue;
  });

  return sorted;
}

/**
 * Calculate student statistics for dashboard/summary
 */
export function calculateStudentStats(students: Student[]) {
  const totalStudents = students.length;
  const activeStudents = students.filter((s) => s.isActive !== false).length;
  const inactiveStudents = totalStudents - activeStudents;

  const departmentStats = new Map<string, number>();
  const sectionStats = new Map<string, number>();

  students.forEach((student) => {
    student.enrollments?.forEach((enrollment: StudentEnrollment) => {
      if (enrollment.section?.department) {
        const deptId = enrollment.section.department.id;
        departmentStats.set(deptId, (departmentStats.get(deptId) || 0) + 1);
      }
      if (enrollment.section) {
        const secId = enrollment.section.id;
        sectionStats.set(secId, (sectionStats.get(secId) || 0) + 1);
      }
    });
  });

  return {
    totalStudents,
    activeStudents,
    inactiveStudents,
    departmentDistribution: Object.fromEntries(departmentStats),
    sectionDistribution: Object.fromEntries(sectionStats),
  };
}
