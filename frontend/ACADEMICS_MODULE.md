# Academics Module Documentation

## Overview

The Academics Module provides comprehensive management of the educational structure including departments, subjects, and sections. It features a hierarchical, organized interface for managing the core academic organization.

## Module Structure

```
frontend/src/app/academics/
├── page.tsx                    # Main academics dashboard
├── departments/
│   └── page.tsx               # Departments management page
└── sections/
    └── page.tsx               # Sections management page
```

## Pages

### 1. Main Dashboard (`/academics`)

The main academics dashboard provides a comprehensive view of the entire academic structure with hierarchical organization.

**Features:**

- **Quick Stats Cards**: Display count of departments, sections, and subjects with clickable navigation
- **Search Functionality**: Filter departments and subjects by name or code
- **Hierarchical Display**: Departments grouped with their subjects and sections
- **Expandable Cards**: Toggle department details using chevron button
- **Create Subject Modal**: Quick subject creation within any department
- **Responsive Grid**: Auto-adjusts from 1 to 3 columns based on screen size

**Key Components:**

- `DepartmentGroup`: Displays a department card with expandable sections for subjects and their associated sections
- Search filter that applies to both department names and subject codes
- Create subject form modal with validation

**API Integration:**

```
GET /academics/departments
GET /academics/subjects
GET /academics/sections
POST /academics/subjects (with form data)
```

### 2. Departments Management (`/academics/departments`)

Dedicated page for managing all departments with CRUD operations.

**Features:**

- **Department Grid**: Cards showing each department with:
  - Department name and code
  - Icon indicating department
  - Subject count badge
  - Preview of first 3 subjects (with "...more" indicator if more exist)
  - Edit and Delete action buttons
- **Search**: Filter departments by name or code
- **Create Department**: Modal form for creating new departments
- **Edit Department**: Modal form for updating departmentdetails
- **Delete Department**: Action button with confirmation workflow
- **Subject Preview**: Shows up to 3 subjects per department with credit information

**Key Data Flow:**

```
Departments Page
├── Fetch all departments
├── Fetch all subjects
├── Group subjects by departmentId
└── Display departments with subject counts and previews
```

**API Integration:**

```
GET /academics/departments
GET /academics/subjects
POST /academics/departments
PATCH /academics/departments/{id}
DELETE /academics/departments/{id}
```

### 3. Sections Management (`/academics/sections`)

Dedicated page for managing sections and assigning subjects to them.

**Features:**

- **Sections Grid**: Cards grouped by department showing:
  - Section name
  - Department code
  - Members indicator
  - "Assign Subjects" action button
- **Grouped Layout**: Sections organized under their department headers
- **Search**: Filter sections by name or department
- **Assign Subjects Modal**: Multi-select modal for assigning subjects to a section
  - Checkbox interface for subject selection
  - Subject details (code, credits) displayed with each option
  - Submit button disabled until subjects selected
  - Shows total selected count in button
- **Responsive**: Grid adapts from 1 to 3 columns

**Key Data Flow:**

```
Sections Page
├── Fetch all sections with department data
├── Fetch all subjects
├── Group sections by department
└── Display assignment interface
```

**API Integration:**

```
GET /academics/sections
GET /academics/subjects
POST /academics/sections/{id}/subjects
```

## Data Models

### Department

```typescript
interface Department {
  id: string;
  name: string;
  code: string;
}
```

### Subject

```typescript
interface Subject {
  id: string;
  name: string;
  code: string;
  companyId: string; // Links to department
  credits: number;
}
```

### Section

```typescript
interface Section {
  id: string;
  name: string;
  department: Department; // Nested department data
}
```

## User Workflows

### Workflow 1: Create a New Department

1. Navigate to `/academics/departments`
2. Click "New Department" button
3. Enter department name and code
4. Click "Create Department"
5. Department appears in grid

### Workflow 2: Add Subjects to Department

1. Navigate to `/academics`
2. Scroll to desired department
3. Click "Add Subject" button on department card
4. Fill in subject name, code, and credits
5. Click "Create Subject"
6. Subject appears under department

### Workflow 3: Organize Sections into Subject Assignments

1. Navigate to `/academics/sections`
2. Find section under appropriate department
3. Click "Assign Subjects" button
4. Select subjects using checkboxes
5. Click "Assign (N)" to save
6. Section now has subjects assigned

### Workflow 4: Search and Filter

- Use search box on any academics page to filter by:
  - Department name
  - Department code
  - Subject name
  - Subject code
  - Section name

## Component Integration

The Academics Module uses the following shared components from the component library:

- **Card**: Container for all data cards and modals
- **Button**: All action buttons with variants (primary, secondary, ghost)
- **Input**: Search and form field inputs
- **Modal**: Create, edit, and assign dialogs
- **Badge**: Status and count indicators
- **Alert**: Error and success alerts
- **ProtectedRoute**: Authentication wrapper for all pages

Example component usage:

```typescript
import { Card, CardBody } from '@/components/Card';
import { Button } from '@/components/Button';
import { Badge } from '@/components/Badge';

<Card className="hover:shadow-soft-lg">
  <CardBody>
    <h3>Subject Name</h3>
    <Badge variant="info">4 credits</Badge>
    <Button onClick={() => handleEdit()}>Edit</Button>
  </CardBody>
</Card>
```

## Styling & Responsiveness

### Responsive Breakpoints

- **Mobile**: 1 column grid
- **Tablet**: 2 column grid
- **Desktop**: 3 column grid

### Color Scheme

- **Departments**: Blue accent (#3B82F6)
- **Sections**: Green accent (#10B981)
- **Subjects**: Purple accent (#A855F7)
- **Backgrounds**: Neutral-50 (#FAFAFA)
- **Text**: Neutral-900 (#111827) for headings

### Interaction Feedback

- Hover states with subtle shadow growth
- Smooth transitions (200ms)
- Disabled state styling for buttons
- Loading skeleton animations

## State Management

The Academics Module uses:

- **React Hooks**: useState for UI state (modals, search, selection)
- **useMemo**: Performance optimization for:
  - Grouping departments with subjects
  - Filtering by search query
  - Subject count calculations
- **useApi**: Custom hook for fetching and managing API data

Example state pattern:

```typescript
const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
const [formData, setFormData] = useState({ name: '', code: '' });

const handleCreate = async () => {
  // Validation
  // API call
  // Success handling
};
```

## Error Handling

All pages include:

- **Error Alerts**: Display API errors with user-friendly messages
- **Loading States**: Skeleton screens while fetching data
- **Empty States**: Helpful messages when no data exists
  - Include call-to-action buttons to create first item
  - Show icons and guidance text
- **Form Validation**: Required field checks before submission
- **Optional Chaining**: Safe access to nested objects (e.g., `section?.department?.name`)

## Future Enhancements

### Phase 1 (Next)

- [ ] Wire up all POST/PATCH/DELETE API calls
- [ ] Add success/error toast notifications
- [ ] Implement form field validation with error messages
- [ ] Add delete confirmation dialogs

### Phase 2

- [ ] Bulk operations (select multiple and delete)
- [ ] Export to CSV functionality
- [ ] Drag-and-drop reordering
- [ ] Duplicate department functionality

### Phase 3

- [ ] Advanced search with filters
- [ ] Batch import from file
- [ ] Department templates for quick setup
- [ ] Subject prerequisites/corequisites UI

### Phase 4

- [ ] Subject scheduling view (timetable integration)
- [ ] Capacity and enrollment management
- [ ] Academic year management
- [ ] Curriculum templates and standards mapping

## Development Notes

### Adding a New Sub-page

1. Create new folder under `/apps/academics/[feature]/`
2. Create `page.tsx` with:

   ```typescript
   'use client';
   import { ProtectedRoute } from '@/components/ProtectedRoute';

   export default function FeaturePage() {
     return (
       <ProtectedRoute>
         {/* Content */}
       </ProtectedRoute>
     );
   }
   ```

3. Add navigation link on main academics page
4. Use shared components from `@/components`
5. Use `useApi` hook for data fetching

### Modifying Existing Features

- **Search Logic**: Update filter logic in `filteredData` useMemo
- **API Endpoints**: Update URL in `useApi()` calls
- **Modal Forms**: Add/remove fields in state and JSX
- **Grouping Logic**: Modify filter/grouping functions in useMemo

### Testing Checklist

- [ ] All API endpoints respond correctly
- [ ] Search filters work across all fields
- [ ] Modals open/close properly
- [ ] Forms validate required fields
- [ ] Responsive design works on mobile/tablet/desktop
- [ ] Error states display helpful messages
- [ ] Empty states show guidance
- [ ] Loading states show skeletons
- [ ] Navigation links work correctly

## Quick Reference

### File Locations

- Main Dashboard: `src/app/academics/page.tsx`
- Departments: `src/app/academics/departments/page.tsx`
- Sections: `src/app/academics/sections/page.tsx`

### Navigation URLs

- `/academics` - Main dashboard
- `/academics/departments` - Departments management
- `/academics/sections` - Sections management

### Key Hooks

- `useApi(url)` - Fetch data from API
- `useState()` - Manage UI state
- `useMemo()` - Memoize expensive calculations

### Common Patterns

- Always wrap pages with `<ProtectedRoute>`
- Use `isLoading` for skeleton screens
- Use `hasError` for error alerts
- Use `filteredData.length > 0` for content vs empty state
- Use `useMemo` for filtering and grouping
