# Education ERP Frontend

A modern, high-performance education management system frontend built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- **Authentication**: JWT-based login system with secure token management
- **Dashboard**: Real-time overview of students, fees, and attendance
- **Student Management**: Create, list, search, and view student details
- **Attendance Marking**: Speed-optimized interface for marking student attendance
- **Finance Management**: Track pending fees, payments, and revenue
- **User Profile**: Manage user information and account settings
- **Responsive Design**: Mobile-first design that works on all devices
- **Error Handling**: Global error handling with user-friendly messages
- **Real-Time Data**: All data integrated with backend APIs (no mock data)

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **HTTP Client**: Axios with JWT interceptor
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home redirect
│   ├── login/             # Login page
│   ├── dashboard/         # Dashboard
│   ├── students/          # Student management
│   │   ├── page.tsx       # Student list
│   │   ├── new/           # Create student
│   │   └── [id]/          # Student details
│   ├── attendance/        # Attendance marking
│   ├── finance/           # Finance management
│   ├── profile/           # User profile
│   └── globals.css        # Global styles
├── components/            # Reusable UI components
│   ├── Button.tsx        # Button component
│   ├── Card.tsx          # Card container
│   ├── Input.tsx         # Form inputs
│   ├── Modal.tsx         # Modal dialog
│   ├── Table.tsx         # Data table
│   ├── Alert.tsx         # Toast notifications
│   ├── Skeleton.tsx      # Loading skeletons
│   ├── Navbar.tsx        # Top navigation
│   └── ProtectedRoute.tsx # Auth wrapper
├── hooks/                 # Custom React hooks
│   ├── useApi.ts         # API data fetching
│   └── useAuth.ts        # Auth state
├── lib/                   # Utility functions
│   ├── api.ts            # Axios client
│   └── auth.ts           # Auth utilities
├── store/                 # State management
│   └── auth.ts           # Auth Zustand store
└── types/                 # TypeScript types
    └── index.ts          # API and domain types
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Configure environment**:
   Create `.env.local` file with:

   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api
   NODE_ENV=development
   ```

3. **Start development server**:

   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
npm start
```

## API Integration

The frontend integrates with the backend API running on `http://localhost:5000/api`.

### Authentication Flow

1. User enters credentials on login page
2. POST request to `/auth/login` with email and password
3. Backend returns JWT token and user info
4. Token stored in localStorage
5. Token automatically attached to all subsequent requests via interceptor
6. On 401 response, user is redirected to login

### API Response Format

All backend responses follow this format:

```typescript
{
  statusCode: 200,
  message: "Success message",
  data: { /* actual data */ }
}
```

### Available Endpoints

- **Auth**: `POST /auth/login`
- **Students**: `GET /students`, `POST /students`, `GET /students/:id`
- **Finance**: `GET /finance/fee-demands`, `POST /finance/fee-demands/:id/pay`
- **Attendance**: `POST /attendance`, `GET /attendance`
- **User**: `GET /users/:id`

## Component Library

### Button

```tsx
<Button variant="primary" size="md" isLoading={false}>
  Click me
</Button>
```

### Card

```tsx
<Card>
  <CardHeader title="Title" />
  <CardBody>Content</CardBody>
  <CardFooter>Footer</CardFooter>
</Card>
```

### Input

```tsx
<Input label="Email" type="email" error={error} placeholder="Enter email" />
```

### Table

```tsx
<Table
  columns={[{ key: 'name', label: 'Name' }]}
  data={items}
  onClick={handleRowClick}
/>
```

### Modal

```tsx
<Modal isOpen={isOpen} onClose={handleClose} title="Title">
  Content
</Modal>
```

## Custom Hooks

### useApi

Fetch data from API with loading and error states:

```typescript
const { data, loading, error, refetch } =
  useApi<Student[]>('/students?limit=10');
```

### useMutation

Execute API mutations:

```typescript
const { mutate, loading, error } = useMutation<Student, CreateStudentRequest>(
  'post',
  '/students'
);

await mutate({ firstName: 'John', ... });
```

### useAuth

Access authentication state:

```typescript
const { user, isAuthenticated, login, logout } = useAuth();
```

## Design System

### Colors

- **Primary**: Blue (UI actions)
- **Success**: Green (#10b981)
- **Danger**: Red (#ef4444)
- **Warning**: Yellow (#f59e0b)
- **Neutral**: Grayscale (backgrounds, text)

### Shadows

- `shadow-soft`: Small soft shadow
- `shadow-soft-lg`: Large soft shadow

### Borders & Radius

- Default border radius: 1rem (16px)
- Borders: 1px solid neutral-200

## Performance Optimizations

- **Code Splitting**: Next.js automatic route-based code splitting
- **Image Optimization**: next/image for responsive images
- **Skeleton Loading**: Skeleton components for better UX
- **API Caching**: Refetch hooks with optional retry logic
- **Tree Shaking**: Unused code removed in production builds

## Error Handling

Global error handling is managed through:

- **API Interceptor**: Catches 401/400/500 errors
- **Error Boundaries**: React error boundaries for component failures
- **Toast Notifications**: User-friendly error messages via `ToastManager`
- **Protected Routes**: Auth check wrapper prevents unauthorized access

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

MIT

## Support

For issues or questions, please contact the development team.

---

**Last Updated**: January 2024
**Version**: 1.0.0
