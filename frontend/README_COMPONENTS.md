# Education ERP - Frontend Component Design System

A **production-ready**, **type-safe**, and **fully documented** component library for modern web applications built with **Next.js 14 + React 18 + Tailwind CSS + TypeScript**.

---

## 📦 What's Included

### Components (10+ Reusable)
- **Button** - Primary, secondary, danger, ghost variants with loading states
- **Card** - Containers with header/body/footer sections
- **Input** - Text inputs with labels, icons, and error states
- **Select** - Dropdowns with error handling
- **Table** - Sortable, clean data tables
- **Modal** - Dialogs with backdrop and footer actions
- **Badge** - Status indicators (success, danger, warning, info)
- **Skeleton** - Loading placeholders with animation
- **Alert** - Status messages with auto-dismiss
- **Navbar** - Top navigation with user menu
- **ProtectedRoute** - Auth wrapper for pages

### Design System
- ✅ **Color Palette**: Semantic colors (success, danger, warning, info) + neutral palette
- ✅ **Typography**: Consistent heading, body, and label styles
- ✅ **Spacing**: 4px-based scale for consistency
- ✅ **Shadows**: Soft shadows for elevation
- ✅ **Responsive**: Mobile-first design from ground up
- ✅ **Icons**: Lucide React integration throughout
- ✅ **Accessibility**: Semantic HTML, proper labels, ARIA attributes

### Documentation
- 📄 **COMPONENT_SYSTEM.md** - Comprehensive guide to all components
- 📄 **DESIGN_TOKENS.md** - Quick reference for colors, spacing, typography
- 📄 **This README** - Getting started and best practices
- 🎨 **Showcase Page** - Interactive component demo at `/showcase`

---

## 🚀 Quick Start

### View Component Showcase

Navigate to `http://localhost:3001/showcase` to see all components in action with interactive examples.

### Using Components

```tsx
import { Button, Card, CardHeader, Input, Badge } from '@/components';

export default function Example() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <Card>
      <CardHeader 
        title="Student Registration"
        action={<Badge variant="info">New</Badge>}
      />
      <form className="space-y-6 p-6">
        <Input
          label="Full Name"
          placeholder="John Doe"
          required
        />
        <Input
          label="Email"
          type="email"
          placeholder="john@example.com"
          required
        />
        <Button 
          onClick={() => setSubmitted(true)}
          isLoading={submitted}
        >
          Register
        </Button>
      </form>
    </Card>
  );
}
```

---

## 📚 Component Documentation

### File Structure
```
src/components/
├── Button.tsx          (50 lines)  - CTA with 4 variants + loading
├── Card.tsx           (120 lines)  - Container with header/body/footer
├── Input.tsx          (100 lines)  - Input + Select components
├── Table.tsx          (130 lines)  - Sortable data table
├── Modal.tsx          (150 lines)  - Dialog + confirm dialog
├── Badge.tsx           (40 lines)  - Status indicators
├── Skeleton.tsx        (60 lines)  - Loading placeholders
├── Alert.tsx           (80 lines)  - Status messages
├── Navbar.tsx         (100 lines)  - Top navigation
├── ProtectedRoute.tsx  (50 lines)  - Auth wrapper
└── index.ts           (12 lines)  - Barrel exports
```

### Component Breakdown

#### 1. Button
```tsx
<Button 
  variant="primary"        // primary | secondary | danger | ghost
  size="md"                // sm | md | lg
  isLoading={false}        // Shows spinner
  disabled={false}
  onClick={handleClick}
>
  Click Me
</Button>
```

#### 2. Card
```tsx
<Card padding="md" hoverable>
  <CardHeader 
    title="Title"
    subtitle="Subtitle"
    action={<Button variant="ghost">action</Button>}
  />
  <CardBody>
    Content goes here
  </CardBody>
  <CardFooter align="between">
    <Button variant="secondary">Cancel</Button>
    <Button>Submit</Button>
  </CardFooter>
</Card>
```

#### 3. Input / Select
```tsx
<Input
  label="Email"
  type="email"
  placeholder="john@example.com"
  icon={<Mail className="w-5 h-5" />}
  error="Invalid email"
  helperText="We'll never share your email"
/>

<Select
  label="Department"
  options={[
    { value: 'cs', label: 'Computer Science' },
    { value: 'ec', label: 'Electronics' }
  ]}
/>
```

#### 4. Table
```tsx
<Table<Student>
  columns={[
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email' },
    {
      key: 'status',
      label: 'Status',
      render: (status) => (
        <Badge variant={status === 'active' ? 'success' : 'danger'}>
          {status}
        </Badge>
      ),
    },
  ]}
  data={students}
  sortBy={sortBy}
  sortOrder={sortOrder}
  onSort={handleSort}
/>
```

#### 5. Modal
```tsx
<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Add Student"
  size="md"
  footer={
    <>
      <Button variant="secondary" onClick={() => setIsOpen(false)}>
        Cancel
      </Button>
      <Button onClick={handleCreate} isLoading={isCreating}>
        Create
      </Button>
    </>
  }
>
  <form className="space-y-4">
    <Input label="Name" />
    <Input label="Email" type="email" />
  </form>
</Modal>
```

#### 6. Badge
```tsx
<Badge variant="success">Active</Badge>
<Badge variant="danger">Inactive</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="info">Notice</Badge>
```

#### 7. Skeleton
```tsx
{loading ? (
  <SkeletonCard />
) : (
  <Card>{data}</Card>
)}

{loading && <Skeleton width="200px" height="24px" />}
```

---

## 🎨 Design Principles

### 1. Clean & Minimal
- Soft shadows (no harsh contrast)
- Rounded corners for friendliness
- Whitespace for clarity
- Neutral color base with semantic accents

### 2. Reusable & Composable
- Small, focused components
- Props for customization
- Compose into larger features
- No component duplication

### 3. Type-Safe
- Full TypeScript support
- No `any` types
- Explicit prop interfaces
- IDE autocompletion throughout

### 4. Accessible
- Semantic HTML (labels, buttons, forms)
- ARIA attributes for screen readers
- Keyboard navigation support
- Focus states for visibility

### 5. Responsive by Default
- Mobile-first approach
- Responsive utilities (sm, md, lg)
- Touch-friendly touch targets
- Tested on all screen sizes

---

## 🎭 Real-World Examples

### Example 1: Student Registration Form
```tsx
'use client';

import { Button, Card, CardHeader, Input, Select } from '@/components';
import { useState } from 'react';

export function StudentForm() {
  const [data, setData] = useState({ name: '', email: '', department: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to create student');
      
      // Success
      setData({ name: '', email: '', department: '' });
      alert('Student created successfully');
    } catch (error) {
      setErrors({ submit: (error as Error).message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="max-w-md">
      <CardHeader title="Register Student" />
      <form onSubmit={handleSubmit} className="space-y-6 p-6">
        <Input
          label="Full Name"
          value={data.name}
          onChange={(e) => setData({ ...data, name: e.target.value })}
          error={errors.name}
          required
        />
        <Input
          label="Email"
          type="email"
          value={data.email}
          onChange={(e) => setData({ ...data, email: e.target.value })}
          error={errors.email}
          required
        />
        <Select
          label="Department"
          value={data.department}
          onChange={(e) => setData({ ...data, department: e.target.value })}
          options={[
            { value: 'cs', label: 'Computer Science' },
            { value: 'ec', label: 'Electronics' },
          ]}
          error={errors.department}
        />
        {errors.submit && (
          <div className="text-sm text-danger">{errors.submit}</div>
        )}
        <Button type="submit" isLoading={isSubmitting}>
          Register
        </Button>
      </form>
    </Card>
  );
}
```

### Example 2: Dashboard Stats
```tsx
import { Card } from '@/components';
import { Users, DollarSign, TrendingUp } from 'lucide-react';

function StatsGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card hoverable>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-neutral-600">Total Students</p>
            <p className="text-3xl font-bold mt-2">1,248</p>
            <p className="text-sm text-success mt-2">↑ 12% from last month</p>
          </div>
          <div className="p-3 rounded-lg bg-blue-100">
            <Users className="w-6 h-6 text-blue-600" />
          </div>
        </div>
      </Card>

      <Card hoverable>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-neutral-600">Revenue</p>
            <p className="text-3xl font-bold mt-2">₹45.2L</p>
            <p className="text-sm text-success mt-2">↑ 5% from last month</p>
          </div>
          <div className="p-3 rounded-lg bg-green-100">
            <DollarSign className="w-6 h-6 text-green-600" />
          </div>
        </div>
      </Card>

      <Card hoverable>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-neutral-600">Growth</p>
            <p className="text-3xl font-bold mt-2">23%</p>
            <p className="text-sm text-warning mt-2">On track for Q2</p>
          </div>
          <div className="p-3 rounded-lg bg-amber-100">
            <TrendingUp className="w-6 h-6 text-amber-600" />
          </div>
        </div>
      </Card>
    </div>
  );
}
```

### Example 3: Data Table with Actions
```tsx
import { Table, Button, Badge, Modal, ConfirmDialog } from '@/components';
import { useState } from 'react';

function StudentList() {
  const [students, setStudents] = useState<Student[]>([...]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  return (
    <>
      <Table<Student>
        columns={[
          { key: 'registerNumber', label: 'Reg. No.', width: '100px' },
          { key: 'firstName', label: 'Name', sortable: true },
          { key: 'email', label: 'Email' },
          {
            key: 'isActive',
            label: 'Status',
            render: (isActive) => (
              <Badge variant={isActive ? 'success' : 'danger'}>
                {isActive ? 'Active' : 'Inactive'}
              </Badge>
            ),
          },
          {
            key: 'id',
            label: 'Actions',
            render: (id) => (
              <div className="flex gap-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    setSelectedId(id);
                    setShowEdit(true);
                  }}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    setSelectedId(id);
                    setShowDelete(true);
                  }}
                >
                  Delete
                </Button>
              </div>
            ),
          },
        ]}
        data={students}
      />

      {/* Dialogs */}
      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit Student">
        {/* Form */}
      </Modal>

      <ConfirmDialog
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        title="Delete Student"
        message="Are you sure?"
        onConfirm={() => {
          // Handle deletion
          setShowDelete(false);
        }}
        isDangerous
      />
    </>
  );
}
```

---

## 🔧 Development Tips

### Importing Components
```tsx
// Individual imports (recommended for tree-shaking)
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';

// Barrel export (convenient)
import { Button, Card, CardHeader, Badge, Modal } from '@/components';
```

### TypeScript Best Practices
```tsx
// ✅ Always type your data
interface Student {
  id: string;
  name: string;
  email: string;
}

// ✅ Use the component types
<Table<Student>
  columns={[
    { key: 'name', label: 'Name' },  // TypeScript knows 'name' is valid
  ]}
  data={students}
/>

// ❌ Avoid using 'any'
const data: any = undefined;  // Bad!

// ✅ Use union types
type Status = 'active' | 'pending' | 'inactive';
```

### Tailwind Best Practices
```tsx
// ✅ Use utility classes
<div className="p-6 bg-white rounded-lg shadow-soft">

// ❌ Avoid inline styles
<div style={{ padding: '24px', background: 'white' }}>

// ✅ Use theme variables
<div className="text-neutral-900">  // From tailwind.config.js

// ❌ Avoid hardcoded colors
<div className="text-[#404040]">
```

### Form Handling Pattern
```tsx
const [formData, setFormData] = useState({
  name: '',
  email: '',
});
const [errors, setErrors] = useState<Record<string, string>>({});

const handleChange = (field: string, value: string) => {
  setFormData(prev => ({ ...prev, [field]: value }));
  // Clear error on change
  if (errors[field]) {
    setErrors(prev => ({ ...prev, [field]: '' }));
  }
};

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    // API call
  } catch (error) {
    setErrors(error.validationErrors);
  }
};
```

---

## 📋 Checklist for New Pages

When building a new page, ensure:

- [ ] All inputs have labels
- [ ] All async operations show loading states
- [ ] Errors are displayed with Alert component
- [ ] Form fields show validation errors
- [ ] Buttons show loading spinners
- [ ] Table rows are clickable with visual feedback
- [ ] Modal footers have clear action buttons
- [ ] None data is handled gracefully (optional chaining, fallbacks)
- [ ] Responsive design tested on mobile/tablet/desktop
- [ ] TypeScript has no `any` types
- [ ] No hardcoded colors (use Tailwind classes)
- [ ] Consistent spacing using design system gaps

---

## 🚀 Performance Tips

1. **Memoize Component Props**
   ```tsx
   const MemoizedCard = React.memo(YourCard);
   ```

2. **Lazy Load Modals & Heavy Components**
   ```tsx
   const Modal = dynamic(() => import('@/components/Modal'));
   ```

3. **Use useCallback for Event Handlers**
   ```tsx
   const handleSort = useCallback((key) => {
     setSortBy(key);
   }, []);
   ```

4. **Virtualize Large Tables**
   Use virtualization for 1000+ rows

---

## 🐛 Debugging Tips

### Component Not Rendering?
- Check TypeScript errors (`npm run type-check`)
- Verify conditional rendering logic
- Check if parent component re-rendered

### Styling Not Applied?
- Verify class name syntax (no typos)
- Check if Tailwind classes are in config
- Use `className` not `class` in JSX

### Form Not Submitting?
- Verify button `type="submit"` for form submission
- Check event.preventDefault() in handler
- Verify form has name attribute on inputs

---

## 📞 Support & Resources

- **Component Docs**: See `COMPONENT_SYSTEM.md`
- **Design Tokens**: See `DESIGN_TOKENS.md`
- **Live Showcase**: Visit `/showcase` page
- **Tailwind Docs**: https://tailwindcss.com
- **Lucide Icons**: https://lucide.dev
- **Next.js Docs**: https://nextjs.org/docs

---

## 📦 Dependencies

```json
{
  "next": "^14.1.4",
  "react": "^18.3.1",
  "typescript": "^5.3.3",
  "tailwindcss": "^3.4.1",
  "lucide-react": "^0.376.0",
  "clsx": "^2.1.1",
  "zustand": "^4.4.7",
  "axios": "^1.6.7"
}
```

---

## ✅ System Status

- [x] Button component with 4 variants
- [x] Card component with sections
- [x] Input & Select components
- [x] Table with sorting
- [x] Modal & ConfirmDialog
- [x] Badge component (5 variants)
- [x] Skeleton loaders
- [x] Alert component
- [x] TypeScript support
- [x] Responsive design
- [x] Documentation (COMPONENT_SYSTEM.md)
- [x] Design tokens (DESIGN_TOKENS.md)
- [x] Showcase page (/showcase)
- [x] Component barrel export (index.ts)

---

**Created**: April 2, 2026  
**Framework**: Next.js 14 + React 18 + Tailwind CSS  
**Made for**: Education ERP System  
**Status**: Production Ready ✅
