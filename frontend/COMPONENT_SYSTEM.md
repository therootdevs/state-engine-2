# Education ERP Component Design System

A modern, clean, reusable component library built with **Next.js 14 + React 18 + Tailwind CSS + TypeScript**.

---

## 📐 Design Principles

### Visual Hierarchy

- **Soft Shadows**: Subtle depth without harsh contrast
- **Rounded Corners**: 0.5rem (8px) for components, 1rem (16px) for cards
- **Consistent Spacing**: 4px base unit (Tailwind default)
- **Minimal Clutter**: Only essential UI elements visible

### Color System

#### Semantic Colors

| Usage   | Color | Tailwind  | Hex       |
| ------- | ----- | --------- | --------- |
| Success | Green | `success` | `#10b981` |
| Danger  | Red   | `danger`  | `#ef4444` |
| Warning | Amber | `warning` | `#f59e0b` |
| Info    | Blue  | `info`    | `#3b82f6` |

#### Neutral Palette

| Level | Value     | Usage                     |
| ----- | --------- | ------------------------- |
| 50    | `#fafafa` | Backgrounds, hover states |
| 100   | `#f5f5f5` | Secondary backgrounds     |
| 200   | `#e5e5e5` | Borders, dividers         |
| 600   | `#525252` | Primary text              |
| 700   | `#404040` | Body text                 |
| 900   | `#171717` | Headings                  |

### Typography

```tailwindcss
/* Heading Styles */
h1: text-3xl font-bold text-neutral-900
h2: text-2xl font-bold text-neutral-900
h3: text-lg font-semibold text-neutral-900

/* Body Text */
p:   text-base text-neutral-700
sm:  text-sm text-neutral-600
xs:  text-xs text-neutral-500

/* Labels */
label: text-sm font-medium text-neutral-700
```

### Spacing System

```tailwindcss
Card Padding:
- sm: p-3   (12px)
- md: p-6   (24px)
- lg: p-8   (32px)

Gap/Margins:
- 2 (8px) for related elements
- 4 (16px) for distinct sections
- 6 (24px) for major sections
- 8+ (32px+) for page margins
```

### Shadow System

```tailwindcss
shadow-soft:      0 1px 3px 0 rgba(0, 0, 0, 0.05)       /* Cards at rest */
shadow-soft-md:   0 4px 6px -1px rgba(0, 0, 0, 0.05)   /* Hover state */
shadow-soft-lg:   0 10px 15px -3px rgba(0, 0, 0, 0.05) /* Modals, dropdowns */
```

---

## 🧩 Component Library

### 1. **Button**

Primary interactive element with 4 variants and 3 sizes.

**File**: `src/components/Button.tsx`

#### Props

```typescript
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'; // default: primary
  size?: 'sm' | 'md' | 'lg'; // default: md
  isLoading?: boolean; // Shows spinner
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
}
```

#### Variants

| Variant     | Usage                    | Colors                          |
| ----------- | ------------------------ | ------------------------------- |
| `primary`   | Main CTAs                | Blue-600 → Blue-700 hover       |
| `secondary` | Secondary actions        | Neutral-200 → Neutral-300 hover |
| `danger`    | Destructive actions      | Red-500 → Red-600 hover         |
| `ghost`     | Tertiary/toolbar buttons | Transparent → Neutral-100 hover |

#### Examples

```tsx
// Primary CTA
<Button onClick={handleSubmit}>Save Student</Button>

// Secondary
<Button variant="secondary" size="sm">Cancel</Button>

// Danger with loading
<Button variant="danger" isLoading={isDeleting}>Delete</Button>

// Ghost for toolbar
<Button variant="ghost"><Trash className="w-4 h-4" /></Button>
```

---

### 2. **Card**

Container for content with consistent styling and optional header/footer.

**File**: `src/components/Card.tsx`

#### Components

##### `<Card>`

```typescript
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'sm' | 'md' | 'lg'; // default: md
  hoverable?: boolean; // Hover shadow effect
  onClick?: () => void;
  className?: string;
}
```

##### `<CardHeader>`

```typescript
interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode; // Right-aligned content (buttons, etc.)
}
```

##### `<CardBody>`

```typescript
interface CardBodyProps {
  children: React.ReactNode;
}
```

##### `<CardFooter>`

```typescript
interface CardFooterProps {
  children: React.ReactNode;
  align?: 'left' | 'right' | 'center' | 'between'; // default: right
}
```

#### Examples

```tsx
// Basic card
<Card>
  <p>Card content</p>
</Card>

// Card with all sections (stats card)
<Card className="hover:shadow-soft-lg transition-shadow">
  <div className="flex items-start justify-between">
    <div>
      <p className="text-sm text-neutral-600">Total Students</p>
      <p className="text-3xl font-bold text-neutral-900 mt-2">1,248</p>
    </div>
    <div className="p-3 rounded-lg bg-blue-100">
      <Users className="w-6 h-6 text-blue-600" />
    </div>
  </div>
</Card>

// Card with header and footer
<Card>
  <CardHeader
    title="Fee Details"
    action={<Button variant="ghost" size="sm">Edit</Button>}
  />
  <CardBody>
    <p>₹5,000 pending</p>
  </CardBody>
  <CardFooter>
    <Button>Pay Now</Button>
  </CardFooter>
</Card>
```

---

### 3. **Input**

Text input with label, error state, and icon support.

**File**: `src/components/Input.tsx`

#### Props

```typescript
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string; // Optional label above input
  error?: string; // Error message triggers red border
  helperText?: string; // Gray helper text
  icon?: React.ReactNode; // Left-aligned icon (lucide-react)
}
```

#### Examples

```tsx
// Basic
<Input
  label="Email"
  type="email"
  placeholder="john@example.com"
  required
/>

// With icon
<Input
  label="Email"
  type="email"
  icon={<Mail className="w-5 h-5" />}
  placeholder="Enter your email"
/>

// With error
<Input
  label="Password"
  type="password"
  error="Password must be at least 8 characters"
/>

// With helper text
<Input
  label="Phone"
  type="tel"
  helperText="Format: +91-XXXXXXXXXX"
/>

// In a form
const [formData, setFormData] = useState({ firstName: '', email: '' });

<form onSubmit={handleSubmit} className="space-y-6">
  <Input
    label="First Name"
    value={formData.firstName}
    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
    error={errors.firstName}
  />
  <Input
    label="Email"
    type="email"
    value={formData.email}
    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
    error={errors.email}
  />
</form>
```

---

### 4. **Select**

Dropdown select with label and error state.

**File**: `src/components/Input.tsx` (Input.tsx exports both Input and Select)

#### Props

```typescript
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: Array<{ value: string; label: string }>;
}
```

#### Examples

```tsx
// Basic select
<Select
  label="Department"
  options={[
    { value: 'CS', label: 'Computer Science' },
    { value: 'EC', label: 'Electronics' },
    { value: 'ME', label: 'Mechanical' },
  ]}
  onChange={(e) => setDepartment(e.target.value)}
/>

// With error
<Select
  label="Branch"
  error="Please select a branch"
  options={branches}
/>

// Multiple & required
<Select
  label="Section"
  options={sections}
  required
  onChange={handleChange}
/>
```

---

### 5. **Table**

Clean, sortable table with custom rendering.

**File**: `src/components/Table.tsx`

#### Props

```typescript
interface Column<T> {
  key: keyof T;
  label: string;
  width?: string; // e.g., '120px'
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode; // Custom cell rendering
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  onClick?: (row: T) => void;
  emptyMessage?: string;
  sortBy?: keyof T;
  sortOrder?: 'asc' | 'desc';
  onSort?: (key: keyof T) => void;
}
```

#### Examples

```tsx
// Basic student table
const columns = [
  { key: 'registerNumber', label: 'Register No.', width: '120px' },
  { key: 'firstName', label: 'First Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  {
    key: 'section',
    label: 'Section',
    render: (_, row) => row.section?.name || 'Not Assigned',
  },
];

<Table<Student>
  columns={columns}
  data={students}
  onClick={(student) => router.push(`/students/${student.id}`)}
  sortBy={sortBy}
  sortOrder={sortOrder}
  onSort={handleSort}
/>;

// Fee demands table with custom rendering
const [fees, setFees] = useState<FeeDemand[]>([]);

<Table<FeeDemand>
  columns={[
    { key: 'id', label: 'ID', width: '100px' },
    {
      key: 'student',
      label: 'Student',
      render: (_, row) => `${row.student?.firstName} ${row.student?.lastName}`,
    },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (val) => `₹${val.toLocaleString()}`,
    },
    {
      key: 'status',
      label: 'Status',
      render: (status) => (
        <Badge variant={status === 'paid' ? 'success' : 'warning'}>
          {status.toUpperCase()}
        </Badge>
      ),
    },
  ]}
  data={fees}
  emptyMessage="No fees found"
/>;
```

---

### 6. **Modal**

Dialog with backdrop, header, body, and optional footer.

**File**: `src/components/Modal.tsx`

#### Props

```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode; // Action buttons
  size?: 'sm' | 'md' | 'lg'; // default: md
}

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  onConfirm: () => void;
  isLoading?: boolean;
  isDangerous?: boolean; // Red confirm button
}
```

#### Examples

```tsx
// State management
const [isOpen, setIsOpen] = useState(false);

// Basic modal
<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Add New Student"
  footer={
    <>
      <Button variant="secondary" onClick={() => setIsOpen(false)}>Cancel</Button>
      <Button onClick={handleCreate}>Create</Button>
    </>
  }
>
  <form className="space-y-6">
    <Input label="First Name" />
    <Input label="Email" type="email" />
    <Select label="Department" options={departments} />
  </form>
</Modal>

// Confirm dialog (for deletions)
<ConfirmDialog
  isOpen={showConfirm}
  onClose={() => setShowConfirm(false)}
  title="Delete Student"
  message={`Are you sure you want to delete ${student.name}? This action is permanent.`}
  onConfirm={handleDelete}
  isDangerous
/>
```

---

### 7. **Badge** ⭐ NEW

Status indicator with semantic variants.

**File**: `src/components/Badge.tsx`

#### Props

```typescript
interface BadgeProps {
  variant?: 'default' | 'success' | 'danger' | 'warning' | 'info';
  children: React.ReactNode;
  className?: string;
}
```

#### Variants

| Variant   | Colors          | Usage                      |
| --------- | --------------- | -------------------------- |
| `default` | Neutral 100/700 | Generic tags               |
| `success` | Green 100/700   | Paid, Active, Approved     |
| `danger`  | Red 100/700     | Failed, Inactive, Rejected |
| `warning` | Amber 100/700   | Pending, Attention needed  |
| `info`    | Blue 100/700    | Informational, Notice      |

#### Examples

```tsx
// Status badges
<Badge variant="success">Active</Badge>
<Badge variant="danger">Inactive</Badge>
<Badge variant="warning">Pending</Badge>

// In tables
<Table<Fee>
  columns={[
    {
      key: 'status',
      label: 'Status',
      render: (status) => (
        <Badge variant={status === 'paid' ? 'success' : 'warning'}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Badge>
      ),
    },
  ]}
  data={fees}
/>

// For enrollment status
<div className="flex gap-2">
  {student.roles?.includes('STUDENT') && <Badge variant="info">Student</Badge>}
  {student.roles?.includes('ADMIN') && <Badge variant="danger">Admin</Badge>}
</div>
```

---

### 8. **Skeleton**

Loading placeholders with pulse animation.

**File**: `src/components/Skeleton.tsx`

#### Components

##### `<Skeleton>` - Generic placeholder

```typescript
interface SkeletonProps {
  width?: string; // default: '100%'
  height?: string; // default: '20px'
  count?: number; // default: 1
  circle?: boolean; // Rounded circle
  className?: string;
}
```

##### `<SkeletonCard>` - Preset card loader

##### `<SkeletonTable>` - Preset table loader

#### Examples

```tsx
// Generic skeleton
{
  loading ? <Skeleton width="200px" height="24px" /> : <h1>{title}</h1>;
}

// Multiple lines
{
  loading ? (
    <Skeleton width="100%" height="16px" count={3} />
  ) : (
    <p>{longText}</p>
  );
}

// Skeleton card preset
{
  loading ? <SkeletonCard /> : <Card>Content</Card>;
}

// Avatar skeleton
<Skeleton width="40px" height="40px" circle />;

// In component with API
function StudentList() {
  const { data: students, loading } = useApi<Student[]>('/students');

  return (
    <>
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {students?.map((student) => (
            <Card key={student.id}>{student.name}</Card>
          ))}
        </div>
      )}
    </>
  );
}
```

---

### 9. **Alert**

Success, error, warning, and info messages with auto-dismiss.

**File**: `src/components/Alert.tsx`

#### Props

```typescript
interface AlertProps {
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  onClose?: () => void;
  autoDismiss?: number; // Milliseconds to auto-close
}
```

#### Examples

```tsx
// Error alert
{error && (
  <Alert
    type="error"
    title="Login Failed"
    message={error}
    onClose={() => setError('')}
  />
)}

// Success with auto-dismiss
<Alert
  type="success"
  title="Student Created"
  message="New student added successfully"
  autoDismiss={3000}
/>

// Info alert
<Alert
  type="info"
  title="Note"
  message="All fees are due by end of month"
/>
```

---

## 📱 Responsive Design

All components are mobile-first and fully responsive:

```tailwindcss
/* Mobile-first approach */
.px-4 py-3 /* Mobile: 16px padding */

sm:px-6 py-4 /* Tablet: 24px padding */

md:px-8 py-6 /* Desktop: 32px padding */
```

Example responsive form:

```tsx
<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
  <Input label="First Name" />
  <Input label="Last Name" />
  <Input className="sm:col-span-2" label="Email" type="email" />
</div>
```

---

## 🎨 Usage Patterns

### Loading States

```tsx
const { data, loading, error } = useApi<Student[]>('/students');

return (
  <>
    {loading && <SkeletonCard />}
    {error && <Alert type="error" title="Error" message={error.message} />}
    {data && <div>{/* render data */}</div>}
  </>
);
```

### Form Handling

```tsx
const [formData, setFormData] = useState({ name: '', email: '' });
const [errors, setErrors] = useState<Record<string, string>>({});

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    await submitForm(formData);
  } catch (err) {
    setErrors(err.fieldErrors);
  }
};

return (
  <form onSubmit={handleSubmit} className="space-y-6">
    <Input
      label="Name"
      value={formData.name}
      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
      error={errors.name}
    />
  </form>
);
```

### Modal with Form

```tsx
const [isOpen, setIsOpen] = useState(false);
const [isSubmitting, setIsSubmitting] = useState(false);

const handleCreate = async () => {
  setIsSubmitting(true);
  try {
    await createStudent(formData);
    setIsOpen(false);
  } finally {
    setIsSubmitting(false);
  }
};

return (
  <Modal
    isOpen={isOpen}
    onClose={() => setIsOpen(false)}
    title="Add Student"
    footer={
      <>
        <Button variant="secondary" onClick={() => setIsOpen(false)}>
          Cancel
        </Button>
        <Button onClick={handleCreate} isLoading={isSubmitting}>
          Create
        </Button>
      </>
    }
  >
    {/* Form fields */}
  </Modal>
);
```

---

## 🚀 Best Practices

### ✅ DO

- Use TypeScript strict mode for type safety
- Compose smaller components into larger layouts
- Memoize component props to prevent unnecessary re-renders
- Use semantic HTML (labels with inputs, buttons for actions)
- Add loading states for async operations
- Validate form inputs with error messages
- Use consistent spacing (gap, margin, padding)
- Test components with different screen sizes
- Keep components focused on single responsibility

### ❌ DON'T

- Don't hardcode colors; use Tailwind classes
- Don't create inline styles; use Tailwind classes
- Don't mix component logic with styling
- Don't pass objects as inline props (use useMemo)
- Don't forget accessibility (roles, aria attributes)
- Don't use `any` types; be explicit with TypeScript
- Don't render without null checks for optional data
- Don't forget mobile responsiveness
- Don't use hardcoded measurements; use Tailwind scale

---

## 📂 File Structure

```
src/components/
├── Button.tsx              # Primary button component
├── Card.tsx               # Card with header/body/footer
├── Input.tsx              # Input + Select components
├── Table.tsx              # Sortable data table
├── Modal.tsx              # Modal + ConfirmDialog
├── Badge.tsx              # Status badges
├── Skeleton.tsx           # Loading placeholders
├── Alert.tsx              # Status alerts
├── Navbar.tsx             # Top navigation
└── ProtectedRoute.tsx     # Auth wrapper
```

---

## 🎯 Color Usage Guide

```
Primary Actions: Blue-600 (info)
Success: Green-600 (success)
Destructive: Red-500 (danger)
Warnings: Amber-500 (warning)
Neutral: Gray palette (neutral-50 to 900)
```

---

## 📊 Example: Building a Feature

Complete example of building a "Student Deletion" feature:

```tsx
'use client';

import { useState } from 'react';
import { Card, CardHeader, CardBody } from '@/components/Card';
import { Button } from '@/components/Button';
import { Alert } from '@/components/Alert';
import { useApi } from '@/hooks/useApi';
import { Student } from '@/types';
import { Trash2 } from 'lucide-react';

export function StudentCard({ student }: { student: Student }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { request } = useApi();

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await request('DELETE', `/students/${student.id}`);
      // Trigger parent re-fetch
    } catch (err) {
      setError('Failed to delete student');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      {error && (
        <Alert
          type="error"
          title="Error"
          message={error}
          onClose={() => setError(null)}
        />
      )}
      <Card hoverable>
        <CardHeader
          title={`${student.firstName} ${student.lastName}`}
          subtitle={student.email}
        />
        <CardBody>
          <p className="text-sm text-neutral-600 mb-4">
            {student.registerNumber}
          </p>
        </CardBody>
        <div className="flex gap-2 mt-4">
          <Button variant="secondary" size="sm">
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            isLoading={isDeleting}
            onClick={handleDelete}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </Card>
    </>
  );
}
```

---

## 🎓 Learning Resources

- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Lucide React Icons](https://lucide.dev)
- [React Component Patterns](https://react.dev/reference)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

---

**Last Updated**: April 2, 2026  
**Version**: 1.0  
**Maintained By**: Education ERP Team
