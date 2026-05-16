// API Response Types
export interface ApiResponse<T = any> {
  statusCode: number;
  message: string;
  data?: T;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
}

// Auth
export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  user: User;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role:
    | 'admin'
    | 'teacher'
    | 'student'
    | 'parent'
    | 'ADMIN'
    | 'SUPER_ADMIN'
    | 'HOD'
    | 'FACULTY'
    | 'STUDENT'
    | 'FINANCE'
    | 'PARENT';
  roles?: string[];
  isActive: boolean;
  createdAt: string;
  phone?: string;
  address?: string;
  // Optional extended properties for admin/teacher/student views
  name?: string;
  companyId?: string;
  departmentId?: string;
  departmentName?: string;
  branchId?: string;
  studentId?: string;
}

// Students
export interface Student {
  id: string;
  userId: string;
  registrationNo: string;
  branchId: string;
  dateOfBirth: string;
  gender: string;
  category?: 'GENERAL' | 'SC_ST' | 'OBC';
  studentClass: string;
  rollNumber: number;
  admissionDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  user?: User;
  // Optional flattened fields used by older UI pages
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  registerNumber?: string;
  department?: Department;
  section?: Section;
  enrollments?: Array<{ section?: Section }>;
}

export interface CreateStudentRequest {
  userId: string;
  registrationNo?: string;
  branchId: string;
  departmentId: string;
  dateOfBirth: string;
  gender: string;
  category: 'GENERAL' | 'SC_ST' | 'OBC';
  admissionRoute: 'FIRST_YEAR' | 'DSE';
  studyYear: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL';
  studentClass: string;
  rollNumber: number;
  admissionDate: string;
  aadhaarNumber?: string;
  bloodGroup?: string;
  annualFamilyIncome?: number;
  domicileState?: string;
  nationality?: string;
  addressLine1?: string;
  addressLine2?: string;
  addressCity?: string;
  addressDistrict?: string;
  addressState?: string;
  addressPincode?: string;
  addressCountry?: string;
  fatherName?: string;
  motherName?: string;
  guardianName?: string;
  guardianPhone?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  previousSchoolName?: string;
  tenthBoard?: string;
  tenthPercentage?: number;
  tenthPassingYear?: number;
  twelfthBoard?: string;
  twelfthPercentage?: number;
  twelfthPassingYear?: number;
  diplomaInstitute?: string;
  diplomaBoard?: string;
  diplomaPercentage?: number;
  diplomaPassingYear?: number;
  bankAccountHolderName?: string;
  bankAccountNumber?: string;
  bankIfscCode?: string;
  bankName?: string;
  bankBranch?: string;
  initialFeePayment?: number;
}

export interface CreateUserForStudentRequest {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  phone?: string;
}

// Finance
export interface FeeDemand {
  id: string;
  student?: Student;
  studentId?: string;
  amount: number;
  dueDate: string;
  status:
    | 'pending'
    | 'paid'
    | 'overdue'
    | 'PENDING'
    | 'PAID'
    | 'PARTIAL'
    | 'OVERDUE';
  description: string;
  createdAt: string;
}

// Department
export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
  isActive: boolean;
}

// Section
export interface Section {
  id: string;
  name: string;
  department: Department;
  isActive: boolean;
}

// Pagination
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: PaginationMeta;
}

// Query Parameters
export interface StudentQuery {
  page?: number;
  limit?: number;
  search?: string;
  departmentId?: string;
  sectionId?: string;
  isActive?: boolean;
  sortBy?: 'createdAt' | 'firstName' | 'email';
  order?: 'ASC' | 'DESC';
}
