# Education ERP - Production Ready

A complete, production-ready Education ERP built with a **NestJS** backend, **Next.js** frontend, **TypeScript**, **PostgreSQL**, and **Prisma ORM**.

## Table of Contents

- [Features](#features)
- [Frontend Foundation](#frontend-foundation)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [Modules](#modules)
- [Best Practices](#best-practices)

## Frontend Foundation

The first frontend milestone is locked by two docs:

- [Core API Contract v1](docs/core-api-contract-v1.md)
- [Frontend Foundation](docs/frontend-foundation.md)

These define the stable frontend-facing routes, user flows, and the first 3 screens to build before expanding the UI surface area.

## Features

✅ **Multi-Tenancy Support** - Isolated data per company with automatic company_id filtering
✅ **JWT Authentication** - Secure token-based authentication with refresh tokens support
✅ **Role-Based Access Control (RBAC)** - 5 roles: ADMIN, HOD, FACULTY, STUDENT, PARENT
✅ **Student Management** - Complete student profiles with parent linking and enrollment
✅ **Academics** - Subjects, Curriculums, Sections with full relationship management
✅ **Attendance Tracking** - Session-based attendance with reporting and statistics
✅ **Timetable Management** - Section-wise timetables with slots and scheduling
✅ **Finance Management** - Fee demands, payments, and student ledger system
✅ **Exams & Results** - Exam management with result tracking and statistics
✅ **Notifications** - Real-time notification system for all users
✅ **Audit Logging** - Complete audit trail for all actions
✅ **Global Error Handling** - Comprehensive exception filters and error responses
✅ **Data Validation** - DTO-based validation using class-validator
✅ **Pagination** - Built-in pagination for all list endpoints

## Tech Stack

- **Framework**: NestJS 10.x
- **Language**: TypeScript 5.x
- **Database**: PostgreSQL 12+
- **ORM**: Prisma 5.x
- **Authentication**: JWT + Passport
- **Password Hashing**: bcrypt
- **Validation**: class-validator + class-transformer
- **Environment**: dotenv

## Project Structure

```
education-erp/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── lib/
│   │   │   └── rbac.ts
│   │   └── store/
│   ├── package.json
│   └── README.md
├── src/
│   ├── common/
│   │   ├── database/
│   │   │   └── prisma.service.ts
│   │   ├── decorators/
│   │   │   ├── roles.decorator.ts
│   │   │   └── company-id.decorator.ts
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── roles.guard.ts
│   │   ├── interceptors/
│   │   │   └── transform.interceptor.ts
│   │   └── strategies/
│   │       └── jwt.strategy.ts
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── students/
│   │   ├── academics/
│   │   ├── attendance/
│   │   ├── timetable/
│   │   ├── finance/
│   │   ├── exams/
│   │   ├── notifications/
│   │   └── admissions/
│   ├── app.module.ts
│   ├── app.controller.ts
│   ├── app.service.ts
│   └── main.ts
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── .env
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

Key folders:

- `src/` - Backend NestJS API code
- `frontend/` - Frontend Next.js application
- `prisma/` - Database schema, migrations, and seed data
- `frontend/src/lib/rbac.ts` - Frontend role-based menu and route access logic

## Installation

### Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL 12+
- Git

### Steps

1. **Clone and Navigate**

   ```bash
   cd n:\PROJECTS\erp
   npm install
   ```

2. **Install Dependencies**

   ```bash
   npm install
   ```

3. **Generate Prisma Client**
   ```bash
   npm run prisma:generate
   ```

## Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/erp_db"

# JWT
JWT_SECRET="your-super-secret-key-min-32-chars"
JWT_EXPIRATION="24h"

# Application
NODE_ENV="development"
PORT=5000
```

For the frontend, create `frontend/.env.local` if it does not exist:

```env
NEXT_PUBLIC_API_BASE_URL="http://localhost:5000/api/v1"
```

**Security Notes:**

- Change `JWT_SECRET` in production
- Use strong, random secrets (min 32 characters)
- Use PostgreSQL for production (not SQLite)
- Enable SSL for database connections

## Database Setup

### 1. Create PostgreSQL Database

```bash
createdb erp_db
```

### 2. Run Migrations

```bash
npm run prisma:migrate
```

This will:

- Create all tables
- Set up indexes
- Configure constraints

### 3. Seed Sample Data (Optional)

```bash
npm run prisma:seed
```

Creates:

- Sample company
- Admin user (email: admin@globaledu.com, password: admin123)
- Sample students (email: student01@globaledu.com through student30@globaledu.com, password: student123)
- Roles (ADMIN, HOD, FACULTY, STUDENT, PARENT)
- Sample branch, department, section
- Sample subjects
- Sample student with enrollment

## Running the Application

### Development Mode

Backend:

```bash
cd state-engine-2
npm run start:dev
```

The backend runs on http://localhost:5000 by default.

Frontend:

```bash
cd state-engine-2/frontend
npm run dev
```

The frontend usually runs on http://localhost:3000 or the next available Next.js port.

Backend and frontend both watch for file changes and auto-restart during development.

### Production Build

```bash
npm run build
npm run start:prod
```

### Database Studio (Visual Explorer)

```bash
npm run prisma:studio
```

Opens interactive Prisma Studio at http://localhost:5555

## API Endpoints

### Health Check

```http
GET /health
GET /
```

### Authentication

```http
POST /auth/login
POST /auth/register
```

**Login Example:**

```json
{
  "email": "admin@globaledu.com",
  "password": "admin123"
}
```

Response includes JWT token for subsequent requests.

**Sample Seed Credentials:**

Admin:

```text
email: admin@globaledu.com
password: admin123
```

Student:

```text
email: student01@globaledu.com
password: student123
```

## RBAC Notes

Frontend RBAC is handled in `frontend/src/lib/rbac.ts`.

Current RBAC behavior includes:

- Role-based menus for Admin, Faculty, and Student experiences
- Campus menu and route access for Admin and Student users with campus permissions
- Grouped `campus.*` capability handling, such as `campus.feedback`, `campus.lms`, and `campus.hostel`
- Finance role access limited to `/admin/finance`

After RBAC changes, validate the frontend with:

```bash
cd frontend
npm run type-check
```

### Users Management

```http
GET    /users                    # List all users (ADMIN)
GET    /users/:id               # Get user details
POST   /users                   # Create user (ADMIN)
PUT    /users/:id               # Update user
DELETE /users/:id               # Delete user (ADMIN)
POST   /users/:id/deactivate    # Deactivate user
POST   /users/:id/activate      # Activate user
POST   /users/:userId/roles/:roleId    # Assign role
DELETE /users/:userId/roles/:roleId    # Remove role
```

### Students Management

```http
POST   /students                # Create student (ADMIN, HOD)
GET    /students                # List students
GET    /students/:id            # Get student details
PUT    /students/:id            # Update student
DELETE /students/:id            # Delete student
POST   /students/:id/parents    # Link parent
DELETE /students/:id/parents/:parentId  # Unlink parent
POST   /students/:id/enrollments       # Enroll in section
GET    /students/:id/enrollments       # Get enrollments
```

### Academics

```http
# Subjects
POST   /academics/subjects
GET    /academics/subjects
GET    /academics/subjects/:id
PUT    /academics/subjects/:id
DELETE /academics/subjects/:id

# Curriculums
POST   /academics/curriculums
GET    /academics/curriculums
GET    /academics/curriculums/:id
PUT    /academics/curriculums/:id
POST   /academics/curriculums/:id/items    # Add curriculum item
DELETE /academics/curriculums/:id

# Sections
POST   /academics/sections
GET    /academics/sections
GET    /academics/sections/:id
PUT    /academics/sections/:id
DELETE /academics/sections/:id
```

### Attendance

```http
POST   /attendance/sessions                # Create session
GET    /attendance/sessions                # List sessions
GET    /attendance/sessions/:id            # Get session
POST   /attendance/sessions/:id/mark       # Mark attendance
POST   /attendance/sessions/:id/mark-bulk  # Bulk attendance
GET    /attendance/students/:studentId/report   # Student report
GET    /attendance/sessions/:id/report    # Class report
DELETE /attendance/sessions/:id
```

### Timetable

```http
POST   /timetables              # Create timetable
GET    /timetables              # List timetables
GET    /timetables/:id          # Get timetable
GET    /timetables/section/:sectionId     # Get by section
PUT    /timetables/:id          # Update timetable
POST   /timetables/:id/slots    # Add slot
POST   /timetables/:id/slots-bulk # Add multiple slots
GET    /timetables/:id/day/:dayOfWeek     # Get day schedule
PUT    /timetables/slots/:slotId          # Update slot
DELETE /timetables/slots/:slotId          # Delete slot
DELETE /timetables/:id
```

### Finance

```http
# Fee Demands
POST   /finance/fee-demands
GET    /finance/fee-demands
GET    /finance/fee-demands/:id
GET    /finance/fee-demands/student/:studentId
PUT    /finance/fee-demands/:id
DELETE /finance/fee-demands/:id

# Fee Payments
POST   /finance/fee-payments
GET    /finance/fee-payments
GET    /finance/fee-payments/:id
GET    /finance/fee-payments/student/:studentId
DELETE /finance/fee-payments/:id

# Ledger
GET    /finance/ledger/student/:studentId
GET    /finance/summary/student/:studentId
```

### Exams & Results

```http
# Exams
POST   /exams
GET    /exams
GET    /exams/:id
GET    /exams/subject/:subjectId
PUT    /exams/:id
DELETE /exams/:id
GET    /exams/:id/statistics

# Results
POST   /exams/results
GET    /exams/results/:resultId
GET    /exams/results/student/:studentId
GET    /exams/results/exam/:examId
PUT    /exams/results/:resultId
DELETE /exams/results/:resultId
```

### Notifications

```http
POST   /notifications           # Create notification
POST   /notifications/bulk      # Bulk create
GET    /notifications/user/:userId              # User notifications
GET    /notifications/user/:userId/unread       # Unread only
GET    /notifications/user/:userId/unread-count # Count
GET    /notifications/:id
PUT    /notifications/:id/mark-read             # Mark as read
PUT    /notifications/user/:userId/mark-all-read
DELETE /notifications/:id
DELETE /notifications/user/:userId/all
```

### Admissions

```http
# Parents
POST   /admissions/parents
GET    /admissions/parents
GET    /admissions/parents/:id
PUT    /admissions/parents/:id
DELETE /admissions/parents/:id
GET    /admissions/parents/:id/students
```

## Authentication

### JWT Token Flow

1. **Register/Login** - Receive JWT token
2. **Include Token** - Add to Authorization header
3. **Token Format** - `Authorization: Bearer <token>`
4. **Automatic Extraction** - JWT guard validates automatically

**Example Request:**

```bash
curl -H "Authorization: Bearer eyJhbGc..." http://localhost:5000/users
```

### Token Claims

```json
{
  "id": "user-uuid",
  "email": "user@example.com",
  "companyId": "company-uuid",
  "iat": 1234567890,
  "exp": 1234654290
}
```

## Modules

### Auth Module

- JWT authentication
- User registration/login
- Token generation and validation
- Password hashing with bcrypt

### Users Module

- User CRUD operations
- Role assignment
- User activation/deactivation
- Password updates

### Students Module

- Student profiles
- Parent linking
- Enrollment management
- Student reports

### Academics Module

- Subject management
- Curriculum design
- Section creation
- Academic structure

### Attendance Module

- Attendance sessions
- Mark attendance (single/bulk)
- Attendance reports
- Statistics calculation

### Timetable Module

- Timetable creation
- Slot management
- Schedule conflict detection
- Daily schedules

### Finance Module

- Fee demand creation
- Payment recording
- Student ledger
- Financial summary

### Exams Module

- Exam management
- Result recording
- Grade calculation
- Exam statistics

### Notifications Module

- Create/send notifications
- Mark as read
- Unread count
- Bulk notifications

### Admissions Module

- Parent management
- Student-parent mapping
- Admission workflows

## Best Practices

### Code Organization

- **Services** - Business logic only
- **Controllers** - Route handling & validation only
- **DTOs** - Request/response validation
- **Guards** - Authorization & authentication
- **Interceptors** - Cross-cutting concerns

### Security

- ✅ Always use DTOs for validation
- ✅ Never expose passwords in responses
- ✅ Validate all user inputs
- ✅ Use company_id for multi-tenancy filtering
- ✅ Implement rate limiting in production
- ✅ Use HTTPS/SSL in production
- ✅ Regularly rotate JWT secrets

### Database

- ✅ Use UUID for all IDs
- ✅ Always include company_id for filtering
- ✅ Create indexes on foreign keys
- ✅ Use transactions for multi-step operations
- ✅ Implement soft deletes where needed

### API Design

- ✅ Use consistent pagination (skip/take)
- ✅ Return standardized responses
- ✅ Use appropriate HTTP status codes
- ✅ Implement proper error messages
- ✅ Document all endpoints

### Testing

```bash
npm run test              # Run tests
npm run test:watch       # Watch mode
npm run test:cov         # Coverage report
npm run test:e2e         # End-to-end tests
```

## Postman Collection

Import [scripts/postman.json] for complete API testing collection with:

- Pre-configured authorization
- Example requests
- Environment variables
- Tests and validations

## Troubleshooting

### Database Connection Error

```
Check DATABASE_URL in .env
Ensure PostgreSQL is running
Verify credentials
```

### JWT Errors

```
Regenerate token via login
Check JWT_SECRET in .env
Verify token format in header
```

### Prisma Errors

```
Clear node_modules: rm -rf node_modules
Reinstall: npm install
Regenerate client: npm run prisma:generate
```

## Production Deployment

### Checklist

- [ ] Database: Use managed PostgreSQL (AWS RDS, Azure Database)
- [ ] Environment: Set NODE_ENV=production
- [ ] Security: Change JWT_SECRET
- [ ] CORS: Configure allowed origins
- [ ] Logging: Enable structured logging
- [ ] Monitoring: Set up application monitoring
- [ ] Backups: Configure automated database backups
- [ ] SSL/TLS: Enable HTTPS
- [ ] Rate Limiting: Implement API rate limiting
- [ ] Documentation: Update API docs

### Docker Setup

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start:prod"]
```

## Support & Documentation

- **Issues**: Report bugs in the repository
- **Discussions**: Ask questions in discussions
- **Documentation**: Check /docs folder
- **API Reference**: Available at /api in development

## License

MIT

---

**Built with ❤️ for Education Management**  
Version: 1.0.0
