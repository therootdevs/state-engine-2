# ERP Core API Contract v1

Frozen on `2026-03-30`

This is the frontend-facing contract for the first ERP UI milestone. New backend changes may add fields, but the routes, request fields, and guaranteed response fields below should be treated as stable.

## Canonical routes

- `POST /auth/login`
- `GET|POST /students`
- `GET|POST /attendance`
- `GET|POST /finance/fee-demands`
- `GET|POST /finance/payments`

Legacy aliases remain available for backward compatibility:

- `/attendance/sessions`
- `/attendance/sessions/:id`
- `/attendance/sessions/:id/mark`
- `/attendance/sessions/:id/mark-bulk`
- `/finance/fee-payments`
- `/finance/fee-payments/:id`
- `/finance/fee-payments/student/:studentId`

## Response envelope

All success responses are wrapped by the global transform interceptor:

```json
{
  "statusCode": 200,
  "message": "Success",
  "data": {},
  "timestamp": "2026-03-30T10:30:00.000Z",
  "path": "/students"
}
```

Error responses follow this shape:

```json
{
  "statusCode": 400,
  "timestamp": "2026-03-30T10:30:00.000Z",
  "path": "/finance/payments",
  "method": "POST",
  "message": "Validation failed",
  "details": null
}
```

## `POST /auth/login`

Request:

```json
{
  "email": "admin@globaledu.com",
  "password": "admin123"
}
```

Guaranteed `data` shape:

```json
{
  "id": "user-uuid",
  "email": "admin@globaledu.com",
  "firstName": "Admin",
  "lastName": "User",
  "companyId": "company-uuid",
  "roles": ["ADMIN"],
  "accessToken": "jwt-token"
}
```

Notes:

- `roles` is now part of the contract and is the frontend entry point for admin, faculty, and student routing.

## `GET /students`

Query:

```json
{
  "skip": 0,
  "take": 10,
  "search": "ananya"
}
```

Guaranteed `data` shape:

```json
{
  "data": [
    {
      "id": "student-uuid",
      "userId": "user-uuid",
      "registrationNo": "REG-1001",
      "branchId": "branch-uuid",
      "dateOfBirth": "2007-05-12T00:00:00.000Z",
      "gender": "F",
      "studentClass": "10-A",
      "rollNumber": 12,
      "admissionDate": "2024-06-01T00:00:00.000Z",
      "isActive": true,
      "createdAt": "2026-03-20T10:30:00.000Z",
      "updatedAt": "2026-03-29T08:15:00.000Z",
      "user": {
        "id": "user-uuid",
        "email": "student@example.com",
        "firstName": "Ananya",
        "lastName": "Sharma"
      },
      "enrollments": [
        {
          "id": "enrollment-uuid",
          "sectionId": "section-uuid",
          "enrollmentDate": "2026-03-01T10:30:00.000Z",
          "isActive": true,
          "section": {
            "id": "section-uuid",
            "name": "Grade 10 A",
            "sectionCode": "10-A",
            "academicYear": "2026-2027"
          }
        }
      ]
    }
  ],
  "pagination": {
    "total": 42,
    "skip": 0,
    "take": 10
  }
}
```

Notes:

- `search` is part of the contract and matches against registration number, class, first name, last name, and email.

## `POST /students`

Request:

```json
{
  "userId": "user-uuid",
  "registrationNo": "REG-1001",
  "branchId": "branch-uuid",
  "dateOfBirth": "2007-05-12",
  "gender": "F",
  "studentClass": "10-A",
  "rollNumber": 12,
  "admissionDate": "2026-06-01"
}
```

Guaranteed `data` shape:

```json
{
  "id": "student-uuid",
  "userId": "user-uuid",
  "registrationNo": "REG-1001",
  "branchId": "branch-uuid",
  "studentClass": "10-A",
  "rollNumber": 12,
  "user": {
    "id": "user-uuid",
    "email": "student@example.com",
    "firstName": "Ananya",
    "lastName": "Sharma"
  }
}
```

## `GET /attendance`

Query:

```json
{
  "skip": 0,
  "take": 10,
  "date": "2026-03-30"
}
```

Guaranteed `data` shape:

```json
{
  "data": [
    {
      "id": "session-uuid",
      "companyId": "company-uuid",
      "sectionId": "section-uuid",
      "subjectId": "subject-uuid",
      "sessionDate": "2026-03-30T09:00:00.000Z",
      "sessionType": "LECTURE",
      "totalStudents": 35,
      "records": [
        {
          "id": "record-uuid",
          "sessionId": "session-uuid",
          "studentId": "student-uuid",
          "status": "PRESENT",
          "remark": null,
          "recordedAt": "2026-03-30T09:10:00.000Z"
        }
      ]
    }
  ],
  "pagination": {
    "total": 3,
    "skip": 0,
    "take": 10
  }
}
```

Notes:

- `date` is meant for the faculty “today’s classes” workflow.

## `POST /attendance`

Request:

```json
{
  "sectionId": "section-uuid",
  "subjectId": "subject-uuid",
  "sessionDate": "2026-03-30T09:00:00.000Z",
  "sessionType": "LECTURE",
  "totalStudents": 35
}
```

Guaranteed `data` shape:

```json
{
  "id": "session-uuid",
  "companyId": "company-uuid",
  "sectionId": "section-uuid",
  "subjectId": "subject-uuid",
  "sessionDate": "2026-03-30T09:00:00.000Z",
  "sessionType": "LECTURE",
  "totalStudents": 35
}
```

## `POST /attendance/:id/mark`

Request:

```json
{
  "studentId": "student-uuid",
  "status": "PRESENT",
  "remark": "Arrived on time"
}
```

Guaranteed `data` shape:

```json
{
  "id": "record-uuid",
  "sessionId": "session-uuid",
  "studentId": "student-uuid",
  "status": "PRESENT",
  "remark": "Arrived on time",
  "recordedAt": "2026-03-30T09:10:00.000Z"
}
```

## `POST /finance/fee-demands`

Request:

```json
{
  "studentId": "student-uuid",
  "amount": 15000,
  "dueDate": "2026-04-10",
  "description": "Term 1 tuition"
}
```

Guaranteed `data` shape:

```json
{
  "id": "demand-uuid",
  "studentId": "student-uuid",
  "amount": 15000,
  "dueDate": "2026-04-10T00:00:00.000Z",
  "status": "PENDING",
  "description": "Term 1 tuition",
  "studentProfile": {
    "id": "student-uuid",
    "registrationNo": "REG-1001"
  }
}
```

## `GET /finance/fee-demands`

Query:

```json
{
  "skip": 0,
  "take": 10
}
```

Guaranteed `data` shape:

```json
{
  "data": [
    {
      "id": "demand-uuid",
      "studentId": "student-uuid",
      "amount": 15000,
      "dueDate": "2026-04-10T00:00:00.000Z",
      "status": "PENDING",
      "description": "Term 1 tuition"
    }
  ],
  "pagination": {
    "total": 12,
    "skip": 0,
    "take": 10
  }
}
```

## `POST /finance/payments`

Request:

```json
{
  "studentId": "student-uuid",
  "amount": 5000,
  "paymentMethod": "ONLINE",
  "transactionId": "TXN-20260330-0001",
  "remarks": "Partial payment"
}
```

Guaranteed `data` shape:

```json
{
  "id": "payment-uuid",
  "studentId": "student-uuid",
  "amount": 5000,
  "paymentDate": "2026-03-30T11:15:00.000Z",
  "paymentMethod": "ONLINE",
  "transactionId": "TXN-20260330-0001",
  "remarks": "Partial payment"
}
```

Notes:

- `transactionId` is the idempotency key. Reusing it should be treated as a duplicate payment attempt.

## `GET /finance/payments`

Query:

```json
{
  "skip": 0,
  "take": 10
}
```

Guaranteed `data` shape:

```json
{
  "data": [
    {
      "id": "payment-uuid",
      "studentId": "student-uuid",
      "amount": 5000,
      "paymentDate": "2026-03-30T11:15:00.000Z",
      "paymentMethod": "ONLINE",
      "transactionId": "TXN-20260330-0001",
      "remarks": "Partial payment"
    }
  ],
  "pagination": {
    "total": 8,
    "skip": 0,
    "take": 10
  }
}
```
