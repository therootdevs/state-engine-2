'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useMutation } from '@/hooks/useApi';
import { Card, CardHeader, CardBody, CardFooter } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input, Select } from '@/components/Input';
import { Alert, ToastManager } from '@/components/Alert';
import { CreateStudentRequest, CreateUserForStudentRequest } from '@/types';
import apiClient from '@/lib/api';
import { ArrowLeft } from 'lucide-react';

interface Branch {
  id: string;
  name: string;
  code: string;
}

interface Department {
  id: string;
  name: string;
  code: string;
  branchId: string;
}

interface Section {
  id: string;
  name: string;
  sectionCode: string;
  branchId: string;
  departmentId: string;
}

export default function CreateStudentPage() {
  const router = useRouter();
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');
  const studentsHomePath = isAdminRoute ? '/admin/students' : '/students';
  const [branches, setBranches] = useState<Branch[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(true);
  const [creatingUser, setCreatingUser] = useState(false);
  const [admissionRoute, setAdmissionRoute] = useState<'FIRST_YEAR' | 'DSE'>(
    'FIRST_YEAR',
  );
  const [studyYear, setStudyYear] = useState<
    'FIRST' | 'SECOND' | 'THIRD' | 'FINAL'
  >('FIRST');
  const [departmentId, setDepartmentId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const {
    mutate: createStudent,
    loading: creatingStudent,
    error: studentError,
  } = useMutation<any, CreateStudentRequest>('post', '/students');

  // Fetch branches on mount
  useEffect(() => {
    const fetchMasterData = async () => {
      try {
        const [branchesResponse, departmentsResponse, sectionsResponse] =
          await Promise.all([
            apiClient.get('/academics/branches?take=500&skip=0'),
            apiClient.get('/academics/departments?take=500&skip=0'),
            apiClient.get('/academics/sections?take=500&skip=0'),
          ]);

        setBranches(branchesResponse.data.data || []);
        setDepartments(departmentsResponse.data.data || []);
        setSections(sectionsResponse.data.data || []);
      } catch (err) {
        console.error('Failed to fetch master data:', err);
      } finally {
        setBranchesLoading(false);
      }
    };
    fetchMasterData();
  }, []);

  // Step 1: User creation form data
  const [userFormData, setUserFormData] = useState<CreateUserForStudentRequest>(
    {
      email: '',
      firstName: '',
      lastName: '',
      password: '',
      phone: '',
    },
  );

  // Step 2: Student creation form data
  const [studentFormData, setStudentFormData] = useState<CreateStudentRequest>({
    userId: '',
    registrationNo: '',
    branchId: '',
    departmentId: '',
    dateOfBirth: '',
    gender: 'M',
    category: 'GENERAL',
    admissionRoute: 'FIRST_YEAR',
    studyYear: 'FIRST',
    studentClass: '',
    rollNumber: 1,
    admissionDate: '',
    aadhaarNumber: '',
    bloodGroup: '',
    annualFamilyIncome: 0,
    domicileState: 'Maharashtra',
    nationality: 'Indian',
    addressLine1: '',
    addressLine2: '',
    addressCity: '',
    addressDistrict: '',
    addressState: '',
    addressPincode: '',
    addressCountry: 'India',
    fatherName: '',
    motherName: '',
    guardianName: '',
    guardianPhone: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    previousSchoolName: '',
    tenthBoard: '',
    tenthPercentage: 0,
    tenthPassingYear: undefined,
    twelfthBoard: '',
    twelfthPercentage: 0,
    twelfthPassingYear: undefined,
    diplomaInstitute: '',
    diplomaBoard: '',
    diplomaPercentage: undefined,
    diplomaPassingYear: undefined,
    bankAccountHolderName: '',
    bankAccountNumber: '',
    bankIfscCode: '',
    bankName: '',
    bankBranch: '',
    initialFeePayment: 0,
  });

  const selectedBranchDepartments = departments.filter(
    (d) => d.branchId === studentFormData.branchId,
  );
  const selectedDepartmentSections = sections.filter(
    (s) =>
      s.branchId === studentFormData.branchId &&
      s.departmentId === departmentId,
  );
  const selectedDepartment = departments.find((d) => d.id === departmentId);

  const [userId, setUserId] = useState<string | null>(null);
  const [validation, setValidation] = useState<Record<string, string>>({});

  const handleUserChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setUserFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (validation[name]) {
      setValidation((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const handleStudentChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setStudentFormData((prev) => ({
      ...prev,
      [name]:
        name === 'rollNumber'
          ? parseInt(value) || 0
          : [
                'annualFamilyIncome',
                'tenthPercentage',
                'twelfthPercentage',
                'diplomaPercentage',
              ].includes(name)
            ? Number(value) || 0
            : [
                  'tenthPassingYear',
                  'twelfthPassingYear',
                  'diplomaPassingYear',
                ].includes(name)
              ? value
                ? parseInt(value)
                : undefined
          : name === 'initialFeePayment'
            ? Math.max(0, Number(value) || 0)
            : value,
    }));
    if (validation[name]) {
      setValidation((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const validateUserForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!userFormData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(userFormData.email)) {
      errors.email = 'Invalid email format';
    }
    if (!userFormData.firstName.trim())
      errors.firstName = 'First name is required';
    if (!userFormData.lastName.trim())
      errors.lastName = 'Last name is required';
    if (!userFormData.password.trim()) errors.password = 'Password is required';
    if (userFormData.password.length < 6)
      errors.password = 'Password must be at least 6 characters';

    setValidation(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStudentForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!studentFormData.registrationNo.trim())
      errors.registrationNo = 'Registration number is required';
    if (!studentFormData.branchId) errors.branchId = 'Branch is required';
    if (!departmentId) errors.departmentId = 'Department is required';
    if (!studentFormData.dateOfBirth)
      errors.dateOfBirth = 'Date of birth is required';
    if (studentFormData.rollNumber < 1)
      errors.rollNumber = 'Roll number must be at least 1';
    if (!studentFormData.admissionDate)
      errors.admissionDate = 'Admission date is required';
    if (!studentFormData.aadhaarNumber?.trim()) {
      errors.aadhaarNumber = 'Aadhaar number is required';
    } else if (!/^\d{12}$/.test(studentFormData.aadhaarNumber.trim())) {
      errors.aadhaarNumber = 'Aadhaar number must be 12 digits';
    }
    if (!studentFormData.bloodGroup?.trim()) {
      errors.bloodGroup = 'Blood group is required';
    }
    if (!studentFormData.addressLine1?.trim()) {
      errors.addressLine1 = 'Address line 1 is required';
    }
    if (!studentFormData.addressState?.trim()) {
      errors.addressState = 'Address state is required';
    }
    if (!studentFormData.addressPincode?.trim()) {
      errors.addressPincode = 'Address pincode is required';
    }
    if (!studentFormData.domicileState?.trim()) {
      errors.domicileState = 'Domicile state is required';
    }
    if (!studentFormData.annualFamilyIncome) {
      errors.annualFamilyIncome = 'Annual family income is required';
    }
    if (!studentFormData.tenthBoard?.trim()) {
      errors.tenthBoard = '10th board is required';
    }
    if (!studentFormData.bankAccountNumber?.trim()) {
      errors.bankAccountNumber = 'Bank account number is required';
    }
    if (!studentFormData.bankIfscCode?.trim()) {
      errors.bankIfscCode = 'IFSC code is required';
    }
    if ((studentFormData.initialFeePayment || 0) < 0) {
      errors.initialFeePayment = 'Initial fee payment cannot be negative';
    }

    setValidation(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateUserForm()) {
      ToastManager.notify({
        type: 'error',
        title: 'Validation Error',
        message: 'Please fill in all required user fields correctly',
      });
      return;
    }

    setCreatingUser(true);
    try {
      // Backend /auth/users CreateUserDto does not accept phone.
      const response = await apiClient.post('/auth/users', {
        email: userFormData.email,
        password: userFormData.password,
        firstName: userFormData.firstName,
        lastName: userFormData.lastName,
        role: 'STUDENT',
      });
      const newUserId = response.data.data?.id || response.data.id;
      setUserId(newUserId);
      setValidation({});
      ToastManager.notify({
        type: 'success',
        title: 'Success',
        message:
          'User account created successfully. Now enter student details.',
      });
    } catch (err: any) {
      const message =
        err?.message ||
        err?.response?.data?.message ||
        'Failed to create user account';
      ToastManager.notify({
        type: 'error',
        title: 'Error Creating User',
        message,
      });
    } finally {
      setCreatingUser(false);
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateStudentForm()) {
      ToastManager.notify({
        type: 'error',
        title: 'Validation Error',
        message: 'Please fill in all required student fields correctly',
      });
      return;
    }

    try {
      const createdStudent = await createStudent({
        ...studentFormData,
        departmentId,
        admissionRoute,
        studyYear,
        category: studentFormData.category,
        initialFeePayment: Number(studentFormData.initialFeePayment || 0),
        studentClass: `${studyYear} YEAR - ${selectedDepartment?.code || 'GEN'} (${admissionRoute === 'DSE' ? 'DSE' : 'FY'})`,
        userId: userId!,
      });

      // Optional section assignment for immediate section/department visibility.
      if (sectionId && createdStudent?.id) {
        await apiClient.post(`/students/${createdStudent.id}/enrollments`, {
          sectionId,
        });
      }

      ToastManager.notify({
        type: 'success',
        title: 'Success',
        message: sectionId
          ? 'Student profile created and section assigned successfully'
          : 'Student profile created successfully',
      });
      router.push(studentsHomePath);
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to create student profile';
      ToastManager.notify({
        type: 'error',
        title: 'Error',
        message,
      });
    }
  };

  const handleEditUser = () => {
    setUserId(null);
    setValidation({});
  };

  return (
    <ProtectedRoute>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {!userId ? (
          // STEP 1: Create User
          <Card>
            <CardHeader
              title="Step 1: Create User Account"
              subtitle="Enter login credentials for the student"
            />
            <CardBody>
              <form onSubmit={handleCreateUser} className="space-y-6">
                {/* Account Information */}
                <div>
                  <h3 className="text-sm font-semibold text-neutral-900 mb-4">
                    Account Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Email"
                      name="email"
                      type="email"
                      value={userFormData.email}
                      onChange={handleUserChange}
                      error={validation.email}
                      required
                    />
                    <Input
                      label="Password"
                      name="password"
                      type="password"
                      value={userFormData.password}
                      onChange={handleUserChange}
                      error={validation.password}
                      required
                    />
                  </div>
                </div>

                {/* Personal Information */}
                <div>
                  <h3 className="text-sm font-semibold text-neutral-900 mb-4">
                    Personal Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="First Name"
                      name="firstName"
                      value={userFormData.firstName}
                      onChange={handleUserChange}
                      error={validation.firstName}
                      required
                    />
                    <Input
                      label="Last Name"
                      name="lastName"
                      value={userFormData.lastName}
                      onChange={handleUserChange}
                      error={validation.lastName}
                      required
                    />
                    <Input
                      label="Phone (Optional)"
                      name="phone"
                      value={userFormData.phone}
                      onChange={handleUserChange}
                    />
                  </div>
                </div>
              </form>
            </CardBody>
            <CardFooter align="right">
              <Button
                variant="secondary"
                onClick={() => router.back()}
                disabled={creatingUser}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleCreateUser}
                isLoading={creatingUser}
              >
                Create Account & Continue
              </Button>
            </CardFooter>
          </Card>
        ) : (
          // STEP 2: Create Student Profile
          <Card>
            <CardHeader
              title="Step 2: Student Academic Profile"
              subtitle="Link user account to academic details"
            />
            <CardBody>
              <form onSubmit={handleCreateStudent} className="space-y-6">
                {studentError && (
                  <Alert
                    type="error"
                    title="Error Creating Student"
                    message={studentError.message}
                  />
                )}

                {/* User Confirmation */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-neutral-900">
                    <span className="font-semibold">Account:</span>{' '}
                    {userFormData.firstName} {userFormData.lastName} (
                    {userFormData.email})
                  </p>
                  <button
                    type="button"
                    onClick={handleEditUser}
                    className="text-xs text-blue-600 hover:text-blue-700 mt-2 underline"
                  >
                    Edit account details
                  </button>
                </div>

                {/* Academic Information */}
                <div>
                  <h3 className="text-sm font-semibold text-neutral-900 mb-4">
                    Academic Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Select
                      label="Admission Route"
                      value={admissionRoute}
                      onChange={(e) => {
                        const route = e.target.value as 'FIRST_YEAR' | 'DSE';
                        setAdmissionRoute(route);
                        if (route === 'DSE') {
                          setStudyYear('SECOND');
                        } else if (studyYear === 'SECOND') {
                          setStudyYear('FIRST');
                        }
                      }}
                      options={[
                        { value: 'FIRST_YEAR', label: 'First Year Admission' },
                        { value: 'DSE', label: 'DSE (Direct Second Year)' },
                      ]}
                    />
                    <Select
                      label="Study Year"
                      value={studyYear}
                      onChange={(e) =>
                        setStudyYear(
                          e.target.value as
                            | 'FIRST'
                            | 'SECOND'
                            | 'THIRD'
                            | 'FINAL',
                        )
                      }
                      options={[
                        { value: 'FIRST', label: 'First Year' },
                        { value: 'SECOND', label: 'Second Year' },
                        { value: 'THIRD', label: 'Third Year' },
                        { value: 'FINAL', label: 'Final Year' },
                      ]}
                    />
                    <Select
                      label="Category"
                      name="category"
                      value={studentFormData.category}
                      onChange={handleStudentChange}
                      options={[
                        { value: 'GENERAL', label: 'General (100%)' },
                        { value: 'OBC', label: 'OBC (50%)' },
                        { value: 'SC_ST', label: 'SC/ST (100% Scholarship)' },
                      ]}
                      required
                    />
                    <Input
                      label="Registration Number"
                      name="registrationNo"
                      value={studentFormData.registrationNo}
                      onChange={handleStudentChange}
                      error={validation.registrationNo}
                      required
                    />
                    {branchesLoading ? (
                      <div className="h-10 bg-neutral-100 rounded-lg animate-pulse" />
                    ) : (
                      <Select
                        label="Branch"
                        name="branchId"
                        value={studentFormData.branchId}
                        onChange={handleStudentChange}
                        error={validation.branchId}
                        options={[
                          { value: '', label: 'Select a branch...' },
                          ...branches.map((b) => ({
                            value: b.id,
                            label: `${b.name} (${b.code})`,
                          })),
                        ]}
                        required
                      />
                    )}
                    <Select
                      label="Department"
                      value={departmentId}
                      onChange={(e) => {
                        setDepartmentId(e.target.value);
                        setSectionId('');
                      }}
                      options={[
                        { value: '', label: 'Select Department' },
                        ...selectedBranchDepartments.map((d) => ({
                          value: d.id,
                          label: `${d.name} (${d.code})`,
                        })),
                      ]}
                      error={validation.departmentId}
                      required
                    />
                    <Select
                      label="Section (Optional)"
                      value={sectionId}
                      onChange={(e) => setSectionId(e.target.value)}
                      options={[
                        { value: '', label: 'Assign later from Student List' },
                        ...selectedDepartmentSections.map((s) => ({
                          value: s.id,
                          label: `${s.name} (${s.sectionCode})`,
                        })),
                      ]}
                    />
                    <Input
                      label="Roll Number"
                      name="rollNumber"
                      type="number"
                      min="1"
                      value={studentFormData.rollNumber}
                      onChange={handleStudentChange}
                      error={validation.rollNumber}
                      required
                    />
                    <Input
                      label="Initial Fee Payment (at admission)"
                      name="initialFeePayment"
                      type="number"
                      min="0"
                      step="0.01"
                      value={studentFormData.initialFeePayment ?? 0}
                      onChange={handleStudentChange}
                      error={validation.initialFeePayment}
                    />
                  </div>
                </div>

                {/* Important Dates */}
                <div>
                  <h3 className="text-sm font-semibold text-neutral-900 mb-4">
                    Important Dates
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Date of Birth"
                      name="dateOfBirth"
                      type="date"
                      value={studentFormData.dateOfBirth}
                      onChange={handleStudentChange}
                      error={validation.dateOfBirth}
                      required
                    />
                    <Input
                      label="Admission Date"
                      name="admissionDate"
                      type="date"
                      value={studentFormData.admissionDate}
                      onChange={handleStudentChange}
                      error={validation.admissionDate}
                      required
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-neutral-900 mb-4">
                    Compliance & Identity
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Aadhaar Number"
                      name="aadhaarNumber"
                      value={studentFormData.aadhaarNumber || ''}
                      onChange={handleStudentChange}
                      error={validation.aadhaarNumber}
                      required
                    />
                    <Select
                      label="Blood Group"
                      name="bloodGroup"
                      value={studentFormData.bloodGroup || ''}
                      onChange={handleStudentChange}
                      error={validation.bloodGroup}
                      options={[
                        { value: '', label: 'Select blood group' },
                        { value: 'A+', label: 'A+' },
                        { value: 'A-', label: 'A-' },
                        { value: 'B+', label: 'B+' },
                        { value: 'B-', label: 'B-' },
                        { value: 'AB+', label: 'AB+' },
                        { value: 'AB-', label: 'AB-' },
                        { value: 'O+', label: 'O+' },
                        { value: 'O-', label: 'O-' },
                      ]}
                      required
                    />
                    <Input
                      label="Annual Family Income"
                      name="annualFamilyIncome"
                      type="number"
                      min="0"
                      value={studentFormData.annualFamilyIncome ?? 0}
                      onChange={handleStudentChange}
                      error={validation.annualFamilyIncome}
                      required
                    />
                    <Input
                      label="Domicile State"
                      name="domicileState"
                      value={studentFormData.domicileState || ''}
                      onChange={handleStudentChange}
                      error={validation.domicileState}
                      required
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-neutral-900 mb-4">
                    Address
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Address Line 1"
                      name="addressLine1"
                      value={studentFormData.addressLine1 || ''}
                      onChange={handleStudentChange}
                      error={validation.addressLine1}
                      required
                    />
                    <Input
                      label="Address Line 2"
                      name="addressLine2"
                      value={studentFormData.addressLine2 || ''}
                      onChange={handleStudentChange}
                    />
                    <Input
                      label="City"
                      name="addressCity"
                      value={studentFormData.addressCity || ''}
                      onChange={handleStudentChange}
                    />
                    <Input
                      label="District"
                      name="addressDistrict"
                      value={studentFormData.addressDistrict || ''}
                      onChange={handleStudentChange}
                    />
                    <Input
                      label="State"
                      name="addressState"
                      value={studentFormData.addressState || ''}
                      onChange={handleStudentChange}
                      error={validation.addressState}
                      required
                    />
                    <Input
                      label="Pincode"
                      name="addressPincode"
                      value={studentFormData.addressPincode || ''}
                      onChange={handleStudentChange}
                      error={validation.addressPincode}
                      required
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-neutral-900 mb-4">
                    Previous Education
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="10th Board"
                      name="tenthBoard"
                      value={studentFormData.tenthBoard || ''}
                      onChange={handleStudentChange}
                      error={validation.tenthBoard}
                      required
                    />
                    <Input
                      label="10th Percentage"
                      name="tenthPercentage"
                      type="number"
                      min="0"
                      step="0.01"
                      value={studentFormData.tenthPercentage ?? 0}
                      onChange={handleStudentChange}
                    />
                    <Input
                      label="10th Passing Year"
                      name="tenthPassingYear"
                      type="number"
                      min="1990"
                      value={studentFormData.tenthPassingYear ?? ''}
                      onChange={handleStudentChange}
                    />
                    <Input
                      label="12th Board"
                      name="twelfthBoard"
                      value={studentFormData.twelfthBoard || ''}
                      onChange={handleStudentChange}
                    />
                    <Input
                      label="12th Percentage"
                      name="twelfthPercentage"
                      type="number"
                      min="0"
                      step="0.01"
                      value={studentFormData.twelfthPercentage ?? 0}
                      onChange={handleStudentChange}
                    />
                    <Input
                      label="12th Passing Year"
                      name="twelfthPassingYear"
                      type="number"
                      min="1990"
                      value={studentFormData.twelfthPassingYear ?? ''}
                      onChange={handleStudentChange}
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-neutral-900 mb-4">
                    Scholarship Bank Account
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Account Holder Name"
                      name="bankAccountHolderName"
                      value={studentFormData.bankAccountHolderName || ''}
                      onChange={handleStudentChange}
                    />
                    <Input
                      label="Bank Account Number"
                      name="bankAccountNumber"
                      value={studentFormData.bankAccountNumber || ''}
                      onChange={handleStudentChange}
                      error={validation.bankAccountNumber}
                      required
                    />
                    <Input
                      label="IFSC Code"
                      name="bankIfscCode"
                      value={studentFormData.bankIfscCode || ''}
                      onChange={handleStudentChange}
                      error={validation.bankIfscCode}
                      required
                    />
                    <Input
                      label="Bank Name"
                      name="bankName"
                      value={studentFormData.bankName || ''}
                      onChange={handleStudentChange}
                    />
                    <Input
                      label="Bank Branch"
                      name="bankBranch"
                      value={studentFormData.bankBranch || ''}
                      onChange={handleStudentChange}
                    />
                  </div>
                </div>

                {/* Gender */}
                <div>
                  <h3 className="text-sm font-semibold text-neutral-900 mb-4">
                    Other Details
                  </h3>
                  <Select
                    label="Gender"
                    name="gender"
                    value={studentFormData.gender}
                    onChange={handleStudentChange}
                    options={[
                      { value: 'M', label: 'Male' },
                      { value: 'F', label: 'Female' },
                      { value: 'Other', label: 'Other' },
                    ]}
                  />
                </div>
              </form>
            </CardBody>
            <CardFooter align="right">
              <Button
                variant="secondary"
                onClick={handleEditUser}
                disabled={creatingStudent}
              >
                Back
              </Button>
              <Button
                variant="primary"
                onClick={handleCreateStudent}
                isLoading={creatingStudent}
              >
                Create Student Profile
              </Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </ProtectedRoute>
  );
}
