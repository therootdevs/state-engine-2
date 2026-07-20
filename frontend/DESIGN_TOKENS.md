# Design System - Quick Reference

## Color Palette

### Semantic Colors

- **Primary**: `bg-blue-600` → `#3b82f6` (Actions, links, focus states)
- **Success**: `bg-green-600` → `#10b981` (Positive actions, approved status)
- **Danger**: `bg-red-500` → `#ef4444` (Destructive actions, errors)
- **Warning**: `bg-amber-500` → `#f59e0b` (Attention needed, pending)
- **Info**: `bg-blue-500` → `#3b82f6` (Informational)

### Neutral Palette

```
bg-neutral-50:   #fafafa  (Page background)
bg-neutral-100:  #f5f5f5  (Secondary background)
bg-neutral-200:  #e5e5e5  (Borders, dividers)
text-neutral-600: #525252 (Secondary text)
text-neutral-700: #404040 (Body text)
text-neutral-900: #171717 (Headings)
```

---

## Typography

### Headings

```tsx
<h1 className="text-3xl font-bold text-neutral-900">Page Title</h1>
<h2 className="text-2xl font-bold text-neutral-900">Section Title</h2>
<h3 className="text-lg font-semibold text-neutral-900">Card Title</h3>
```

### Body Text

```tsx
<p className="text-base text-neutral-700">Regular paragraph</p>
<p className="text-sm text-neutral-600">Secondary text</p>
<p className="text-xs text-neutral-500">Helper text</p>
```

### Labels

```tsx
<label className="text-sm font-medium text-neutral-700">Input Label</label>
```

---

## Spacing

### Padding

- **Card**: `p-6` (24px) for content sections
- **Compact**: `p-3` (12px) for dense layouts
- **Spacious**: `p-8` (32px) for main containers

### Gaps

- **Related items**: `gap-2` (8px)
- **Component sections**: `gap-4` (16px)
- **Major sections**: `gap-6` (24px)
- **Full page**: `gap-8` or `gap-12` (32px/48px)

### Margins

- **Between sections**: `mb-6` (24px)
- **Between groups**: `mb-4` (16px)
- **Tight**: `mb-2` (8px)

---

## Shadows

### Usage Rules

```
shadow-soft:     Cards at rest
shadow-soft-md:  Hover states (cards, hover effects)
shadow-soft-lg:  Floating elements (modals, dropdowns)
```

Examples:

```tsx
<Card className="shadow-soft">Basic card</Card>
<Card className="hover:shadow-soft-md transition-shadow">Hoverable card</Card>
<div className="fixed shadow-soft-lg">Modal, dropdown</div>
```

---

## Border Radius

- **Buttons**: `rounded-lg` (0.5rem / 8px)
- **Cards**: `rounded-2xl` (1rem / 16px)
- **Inputs**: `rounded-lg` (0.5rem / 8px)
- **Badges**: `rounded-full` (9999px)

---

## Component Quick Commands

### Button Variants

```tsx
<Button>Primary CTA</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="danger">Delete</Button>
<Button variant="ghost">Link-like</Button>
```

### Button Sizes

```tsx
<Button size="sm">Small (12px padding)</Button>
<Button size="md">Medium (16px padding)</Button>
<Button size="lg">Large (24px padding)</Button>
```

### Badge Statuses

```tsx
<Badge variant="success">Active</Badge>
<Badge variant="danger">Failed</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="info">Notice</Badge>
```

### Card Sections

```tsx
<Card>
  <CardHeader title="Title" action={<Button />} />
  <CardBody>Content</CardBody>
  <CardFooter>Actions</CardFooter>
</Card>
```

---

## Common Patterns

### Form Layout

```tsx
<div className="space-y-6 max-w-md">
  <Input label="Field 1" />
  <Input label="Field 2" />
  <div className="flex gap-3">
    <Button>Submit</Button>
    <Button variant="secondary">Cancel</Button>
  </div>
</div>
```

### Stats Grid (Responsive)

```tsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
  <Card>Stats</Card>
  {/* Repeats */}
</div>
```

### List with Actions

```tsx
<Card>
  {items.map((item) => (
    <div
      key={item.id}
      className="flex justify-between items-center p-4 border-b border-neutral-200"
    >
      <div>
        <p className="font-medium">{item.name}</p>
        <p className="text-sm text-neutral-600">{item.description}</p>
      </div>
      <div className="flex gap-2">
        <Button variant="ghost" size="sm">
          Edit
        </Button>
        <Button variant="danger" size="sm">
          Delete
        </Button>
      </div>
    </div>
  ))}
</Card>
```

### Loading State

```tsx
{
  loading ? (
    <SkeletonCard />
  ) : error ? (
    <Alert type="error" title="Error" message={error.message} />
  ) : (
    <Card>{data}</Card>
  );
}
```

---

## Responsive Breakpoints

```tailwindcss
Mobile first approach:
- No prefix: Mobile (< 640px)
- sm: Tablets (≥ 640px)
- md: Medium (≥ 768px)
- lg: Desktops (≥ 1024px)
- xl: Large (≥ 1280px)
```

Example:

```tsx
<div className="px-4 py-3 sm:px-6 sm:py-4 lg:px-8 lg:py-6">
  Padding increases on larger screens
</div>
```

---

## Dos & Don'ts

### ✅ DO

- Use Tailwind utility classes (never inline styles)
- Mobile-first responsive design
- Semantic HTML (labels with inputs, buttons for actions)
- Component composition over duplication
- TypeScript for type safety
- Null checks for optional data

### ❌ DON'T

- Hardcode color hex values
- Use `any` in TypeScript
- Create local color variables
- Skip error states
- Render without loading indicators
- Forget accessibility (labels, roles)

---

## Icons (Lucide React)

All icons from `lucide-react`:

```tsx
import { Mail, Lock, Users, Delete, Download, Search } from 'lucide-react';

<Button>
  <Mail className="w-4 h-4 mr-2" />
  Send
</Button>;
```

**Icon sizes**: `w-4 h-4` (16px), `w-5 h-5` (20px), `w-6 h-6` (24px)

---

## Common Mistakes & Fixes

### ❌ Wrong

```tsx
<Card className="bg-white p-8 shadow-lg rounded-xl">
  Content with hardcoded styles
</Card>
```

### ✅ Right

```tsx
<Card padding="lg">Content using design system</Card>
```

---

### ❌ Wrong

```tsx
<div>
  {student.name}
  {/* Crashes if student is undefined */}
</div>
```

### ✅ Right

```tsx
<div>
  {student?.name || 'Unknown'}
  {/* Safe with fallback */}
</div>
```

---

### ❌ Wrong

```tsx
<Button onClick={handleClick} className="p-2 bg-blue-600 text-white">
  Custom styling instead of variants
</Button>
```

### ✅ Right

```tsx
<Button variant="primary" size="md" onClick={handleClick}>
  Using system variants
</Button>
```

---

## Tailwind Config Reference

**File**: `tailwind.config.js`

```javascript
theme: {
  extend: {
    colors: {
      success: '#10b981',
      danger: '#ef4444',
      warning: '#f59e0b',
      info: '#3b82f6',
      neutral: { /* 50-900 */ }
    },
    boxShadow: {
      soft: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
      'soft-md': '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
      'soft-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.05)',
    }
  }
}
```

---

## Component Imports

```tsx
// Individual imports
import { Button } from '@/components/Button';
import { Card, CardHeader, CardBody } from '@/components/Card';

// Or use barrel export
import { Button, Card, CardHeader, CardBody, Badge, Modal } from '@/components';
```

---

## Testing Components

Each component is TypeScript-safe and includes:

- ✅ Type-safe props
- ✅ Default values for optional props
- ✅ Responsive design (mobile-first)
- ✅ Semantic HTML
- ✅ Accessible interactions

---

**Last Updated**: April 2, 2026

For detailed documentation, see `COMPONENT_SYSTEM.md`
