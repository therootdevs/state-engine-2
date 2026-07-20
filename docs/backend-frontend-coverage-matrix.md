# Backend-Frontend-Schema Coverage Matrix

Generated: 2026-04-22 22:46:48

## Module Matrix

| Module        | Controller Roots | Frontend API Roots | Frontend Routes                                                                                                                                                                                                                                                                                                                                                                                       | Prisma Touchpoints (Top 10)                                                                                                                                                                           | Status    |
| ------------- | ---------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| academics     | academics        | academics(25)      | /academics, /academics/assignments, /academics/departments, /academics/prerequisites, /academics/resources, /academics/sections, /academics/session-control, /admin/academics, /admin/academics/departments, /admin/academics/prerequisites, /admin/academics/sections, /admin/academics/timetables                                                                                                   | SubjectPrerequisite(3), Exam(2), TimetableSlot(1), StudentEnrollment(1), Timetable(4), Result(17), FacultyMaster(7), RoomMaster(3), Semester(30), AcademicSession(8)                                  | Connected |
| admissions    | admissions       | admissions(4)      | /admin/admissions, /admin/admissions/compliance, /admin/admissions/manage, /admin/admissions/preferences, /admin/admissions/workflow, /admissions, /admissions/compliance, /admissions/preferences, /admissions/workflow                                                                                                                                                                              | Document(20), AdmissionDocument(6), Section(1), AdmissionApplication(9), AdmissionTimeline(6), Result(4), FeePolicy(1), StudentCompliance(2), ParentCommunicationPreference(2), UserRoleAssignment(1) | Connected |
| attendance    | attendance       | attendance(5)      | /admin/attendance, /admin/attendance/governance, /admin/attendance/heatmap, /admin/attendance/history, /admin/attendance/marking, /attendance, /attendance/governance, /attendance/heatmap, /attendance/history, /attendance/marking, /faculty/attendance, /faculty/attendance/governance, /faculty/attendance/heatmap, /faculty/attendance/history, /faculty/attendance/marking, /student/attendance | AttendanceRecord(16), AttendanceSession(9), AttendancePolicy(3), Notification(3), AttendanceCorrectionRequest(5), Company(3), User(10), StudentProfile(25), StudentEnrollment(2), Section(28)         | Connected |
| auth          | auth             | auth(1)            | -                                                                                                                                                                                                                                                                                                                                                                                                     | Parent(1), Section(2), RolePermission(4), Department(9), User(66), Role(34), Company(25)                                                                                                              | Connected |
| campus        | campus           | campus(5)          | /admin/campus, /admin/campus/operations, /campus, /student/campus                                                                                                                                                                                                                                                                                                                                     | MentorAssignment(3), TnpJobPosting(3), TnpApplication(3), LmsMaterial(2), InventoryItem(4), InventoryLog(1), HostelBlock(3), IdCardTemplate(3), IdCardRecord(2), LeaveRequest(7)                      | Connected |
| employees     | employees        | employees(4)       | /admin/employees, /admin/employees/new, /employees, /employees/new                                                                                                                                                                                                                                                                                                                                    | Branch(4), Department(24), EmployeeProfile(11), Company(13), User(16), Role(20), UserRoleAssignment(3)                                                                                                | Connected |
| exams         | exams            | exams(4)           | /admin/exams, /exams, /exams/grading, /faculty/exams, /student/exams                                                                                                                                                                                                                                                                                                                                  | ExamTimetable(1), Exam(60), Timetable(2), Notification(1), GradingScheme(9), Result(21), StudentProfile(7), Company(1), User(8), SectionSubject(1)                                                    | Connected |
| finance       | finance          | finance(10)        | /admin/finance, /admin/finance/components, /admin/finance/defaulters, /admin/finance/invoices, /admin/finance/ledger, /admin/finance/new-fee, /admin/finance/receipts, /finance, /finance/components, /finance/defaulters, /finance/invoices, /finance/ledger, /finance/new-fee, /finance/receipts, /finance/receipts/settings, /finance/structures                                                   | FeeInstallment(1), FeeDiscount(3), FeePayment(31), FeeStructure(3), FeeAllocation(3), FeeCreditNote(2), FeePolicy(5), ReportJob(6), Notification(4), AuditLog(4)                                      | Connected |
| notifications | notifications    | notifications(7)   | /admin/notifications, /faculty/notifications, /notifications, /student/notifications                                                                                                                                                                                                                                                                                                                  | Result(3), MessageTemplate(3), Notification(53), User(52), Company(2), Subject(3)                                                                                                                     | Connected |
| students      | students         | students(10)       | /admin/students, /admin/students/edit, /admin/students/new, /faculty/students, /students, /students/dashboard, /students/edit, /students/enhanced, /students/new                                                                                                                                                                                                                                      | Document(3), Exam(7), StudentEnrollment(4), AttendanceRecord(7), Result(6), FeePayment(6), StudentLedger(3), FeeDemand(5), FeePolicy(3), Section(39)                                                  | Connected |
| timetable     | timetables       | timetables(9)      | /admin/academics/timetables, /admin/timetables, /timetables                                                                                                                                                                                                                                                                                                                                           | Result(2), TimetableSlot(9), AcademicYear(4), FacultyMaster(7), Semester(4), Subject(15), Company(2), Section(13), Timetable(42), SectionSubject(1)                                                   | Connected |
| users         | users            | users(1)           | /admin/users                                                                                                                                                                                                                                                                                                                                                                                          | Company(3), EmployeeProfile(4), StudentProfile(1), User(31), Role(8), UserRoleAssignment(3)                                                                                                           | Connected |
| workflows     | workflows        | workflows(1)       | /admin/workflows                                                                                                                                                                                                                                                                                                                                                                                      | Company(1), Exam(1), User(1), Role(3)                                                                                                                                                                 | Connected |

## Coverage Gaps

### Backend Roots Missing Frontend API Usage

- None

### Schema-Only Models (0 backend refs, 0 frontend refs)

- None

### Backend-Only Models (>0 backend refs, 0 frontend refs)

- None

## Model Counts

| Model                         | Backend Count | Frontend Count |
| ----------------------------- | ------------: | -------------: |
| AcademicSession               |             9 |              3 |
| AcademicYear                  |            35 |             52 |
| AdmissionApplication          |             9 |              5 |
| AdmissionDocument             |             6 |              3 |
| AdmissionTimeline             |             6 |              3 |
| AttendanceCorrectionRequest   |             5 |              3 |
| AttendancePolicy              |             3 |              3 |
| AttendanceRecord              |            23 |              9 |
| AttendanceSession             |             9 |             12 |
| AuditLog                      |             8 |              2 |
| Branch                        |            60 |             24 |
| CertificateRequest            |             8 |              5 |
| Company                       |           101 |             18 |
| Curriculum                    |            18 |              7 |
| CurriculumItem                |             3 |              2 |
| Department                    |           145 |            216 |
| Document                      |            26 |             35 |
| EmployeeProfile               |            33 |              7 |
| Exam                          |            87 |             94 |
| ExamTimetable                 |             1 |              3 |
| FacultyMaster                 |            14 |              3 |
| FeeAllocation                 |             3 |              2 |
| FeeComponent                  |             5 |              4 |
| FeeCreditNote                 |             2 |              2 |
| FeedbackForm                  |             4 |              8 |
| FeedbackQuestion              |             1 |              2 |
| FeedbackResponse              |             3 |              2 |
| FeeDemand                     |            30 |              7 |
| FeeDiscount                   |             3 |              2 |
| FeeInstallment                |             1 |              2 |
| FeeInvoice                    |             7 |              4 |
| FeeInvoiceLine                |             3 |              2 |
| FeePayment                    |            37 |              5 |
| FeePolicy                     |             9 |              3 |
| FeeStructure                  |             3 |              2 |
| FinanceReceipt                |            11 |              2 |
| GradingScheme                 |             9 |              2 |
| HostelAllocation              |             2 |              2 |
| HostelBlock                   |             3 |              3 |
| HostelRoom                    |             3 |              2 |
| IdCardRecord                  |             2 |              2 |
| IdCardTemplate                |             3 |              3 |
| InventoryItem                 |             4 |              2 |
| InventoryLog                  |             1 |              2 |
| LeaveRequest                  |             7 |              3 |
| LmsMaterial                   |             2 |              5 |
| MentorAssignment              |             3 |              2 |
| MessageTemplate               |             3 |              2 |
| Notification                  |            68 |             91 |
| Parent                        |            60 |             23 |
| ParentCommunicationPreference |             2 |              3 |
| ReportJob                     |             6 |              3 |
| Result                        |            82 |             31 |
| Role                          |           125 |             97 |
| RolePermission                |             5 |              2 |
| RoomMaster                    |             3 |              2 |
| Section                       |           148 |            379 |
| SectionSubject                |             8 |              4 |
| Semester                      |            34 |             27 |
| StudentCompliance             |             2 |              4 |
| StudentEnrollment             |             7 |              7 |
| StudentLedger                 |            33 |              3 |
| StudentParentMap              |             5 |              2 |
| StudentProfile                |           153 |             39 |
| Subject                       |           135 |            174 |
| SubjectFacultyAssignment      |             7 |              2 |
| SubjectPrerequisite           |             3 |              2 |
| Timetable                     |            51 |             78 |
| TimetableSlot                 |            10 |              2 |
| TnpApplication                |             3 |              2 |
| TnpJobPosting                 |             3 |              5 |
| User                          |           403 |            303 |
| UserRoleAssignment            |            10 |              2 |
| WorkflowInstance              |            21 |              2 |
| WorkflowTransition            |             6 |              2 |
