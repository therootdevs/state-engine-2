// Frontend types for Student module

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
}

export interface Section {
  id: string;
  name: string;
  code: string;
  department: Department;
  academicYear?: string;
}

export interface StudentEnrollment {
  id: string;
  studentId: string;
  section: Section;
  enrollmentDate: string;
  status: 'active' | 'completed' | 'dropped';
}

export interface Student {
  id: string;
  userId: string;
  user: User;
  registrationNo: string;
  studentClass: string;
  rollNumber: number;
  admissionDate: string;
  isActive?: boolean;
  enrollments?: StudentEnrollment[];
  createdAt: string;
  updatedAt: string;
}

export interface StudentProfile {
  student: Student;
  attendanceStats: {
    present: number;
    absent: number;
    late: number;
    totalDays: number;
    attendancePercentage: number;
  };
  feeStatus: {
    totalFees: number;
    paidFees: number;
    pendingFees: number;
    nextDueDate: string;
  };
  academicStats: {
    totalSubjects: number;
    averageGPA: number;
    highestScore: number;
    lowestScore: number;
  };
  recentActivity: Array<{
    id: string;
    type: 'attendance' | 'fee' | 'grade' | 'enrollment';
    title: string;
    date: string;
    details?: string;
  }>;
}

export interface FilterState {
  search?: string;
  department?: string;
  section?: string;
  status?: 'active' | 'inactive';
  admissionYear?: string;
}

export interface StudentFilterOptions {
  departments: Array<{ id: string; name: string }>;
  sections: Array<{ id: string; name: string }>;
  admissionYears: number[];
}

export interface StudentStatsResponse {
  data: {
    totalStudents: number;
    activeStudents: number;
    inactiveStudents: number;
    departmentDistribution: Record<string, number>;
    sectionDistribution: Record<string, number>;
  };
}

export interface StudentListResponse {
  data: Student[];
  meta: {
    total: number;
    skip: number;
    take: number;
  };
}

export interface StudentProfileResponse {
  data: StudentProfile;
}
