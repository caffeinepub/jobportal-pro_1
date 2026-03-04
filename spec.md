# Job Portal - Professional Career Platform

## Current State

This is a new project. No existing codebase.

## Requested Changes (Diff)

### Add

**Backend Data Models:**
- **User Profile System**
  - User identity with role (JobSeeker, Employer, Admin)
  - Profile data: name, email, bio, skills array, phone, location
  - Resume storage reference for job seekers
  - Company information for employers (company name, description, website)
  - Account creation timestamp

- **Job Posting System**
  - Job listings with title, description, location, salary range
  - Employment type (Full-time, Part-time, Contract, Internship)
  - Experience level required
  - Skills required array
  - Company reference to employer
  - Posted date and application deadline
  - Status (Active, Closed, Draft)

- **Application Management**
  - Job applications linking job seekers to jobs
  - Application status (Pending, Reviewed, Accepted, Rejected)
  - Application timestamp
  - Cover letter text
  - Resume reference

- **Saved Jobs**
  - Job seekers can bookmark jobs for later
  - Track saved timestamp

**Backend Operations:**
- User authentication via Internet Computer Principal
- Role-based access control (3 roles: JobSeeker, Employer, Admin)
- Profile CRUD operations (role-specific fields)
- Job posting CRUD (employers only)
- Job search and filtering (by title, location, company, skills, type)
- Job application submission and management
- Application status updates (employers and admins)
- Save/unsave jobs functionality
- Resume upload/download via blob storage
- Admin user management (view all users, update roles, delete users)
- Admin job management (view all jobs, delete inappropriate content)
- Dashboard statistics (applied jobs count, saved jobs, posted jobs, total applicants)

**Frontend Pages and Features:**

*Public Pages:*
- **Home Page**: Hero section, featured jobs, search bar, job categories, call-to-action
- **Login Page**: Authentication with role selection context
- **Register Page**: Registration with role selection (JobSeeker/Employer)
- **Job Listings Page**: Searchable/filterable job cards with pagination
- **Job Details Page**: Full job information, apply button, company info

*Job Seeker Pages:*
- **Dashboard**: Stats cards (applied, saved, profile views), recent applications
- **Profile Page**: Editable profile form, skills management, resume upload
- **Applied Jobs Page**: List of all applications with status badges
- **Saved Jobs Page**: Bookmarked jobs with quick apply

*Employer Pages:*
- **Dashboard**: Stats (active jobs, total applicants, pending reviews), recent applications
- **Post Job Page**: Comprehensive job posting form with validation
- **Manage Jobs Page**: Table of posted jobs with edit/delete/status controls
- **Applicants Page**: Filterable list of applicants with accept/reject actions

*Admin Pages:*
- **Admin Dashboard**: Platform-wide stats (total users, jobs, applications)
- **Manage Users**: Table with user info, role badges, delete capability
- **Manage Jobs**: All jobs across platform with moderation controls

**UI Components:**
- Professional navbar with role-based navigation
- Sidebar dashboard layout with active state indicators
- Job card component with company logo, title, location, salary
- Application status badges (color-coded)
- Search and filter panel with multiple criteria
- Loading skeletons for async operations
- Toast notification system for user feedback
- Modal dialogs for confirmations
- Protected route wrapper for role-based access
- Pagination controls
- Form components with validation states
- Mobile-responsive hamburger menu

### Modify

N/A - New project

### Remove

N/A - New project

## Implementation Plan

1. **Component Selection**
   - Select `authorization` component for role-based access control
   - Select `blob-storage` component for resume file management

2. **Backend Development (Motoko)**
   - Generate user management system with three distinct roles
   - Implement job posting system with full CRUD operations
   - Build application tracking system with status workflows
   - Create saved jobs functionality
   - Implement search and filter logic with multiple criteria
   - Add dashboard statistics aggregation functions
   - Build admin moderation capabilities
   - Set up blob storage integration for resume uploads

3. **Frontend Development (React + Tailwind)**
   - Set up routing with role-based protected routes
   - Build authentication flows (login, register with role selection)
   - Create shared layout components (navbar, sidebar, footer)
   - Implement all public pages with job browsing
   - Build job seeker dashboard and profile management
   - Create employer dashboard with job posting and applicant management
   - Develop admin dashboard with platform-wide controls
   - Integrate backend APIs throughout all features
   - Add toast notification system
   - Implement loading and error states
   - Ensure mobile responsiveness across all pages

4. **Validation and Deployment**
   - Run TypeScript checks
   - Run build validation
   - Deploy preview

## UX Notes

**Design Direction:**
- Clean, corporate aesthetic similar to LinkedIn
- Professional color palette (blues, grays, whites)
- Card-based layouts for content browsing
- Sidebar navigation for dashboard sections
- Clear visual hierarchy with proper typography scale
- Consistent button styles (primary, secondary, danger)
- Status badges with semantic colors (green=accepted, yellow=pending, red=rejected)

**Key User Flows:**

*Job Seeker Journey:*
1. Register as job seeker → Complete profile → Upload resume
2. Browse jobs → Filter by criteria → View details → Apply or Save
3. Track applications from dashboard → View status updates
4. Manage profile and update resume as needed

*Employer Journey:*
1. Register as employer → Set up company profile
2. Post new job with all details → Review and publish
3. View applicants → Review applications → Accept or reject
4. Manage active job listings → Edit or close positions

*Admin Journey:*
1. Login as admin → View platform overview
2. Monitor user activity → Moderate inappropriate content
3. Manage users and jobs → Delete violations
4. Track platform health metrics

**Interaction Patterns:**
- Toast notifications for all actions (success/error feedback)
- Confirmation modals for destructive actions (delete, reject)
- Inline validation on forms with clear error messages
- Loading states during async operations (skeletons, spinners)
- Empty states with helpful CTAs when no data exists
- Pagination for long lists (10-20 items per page)
- Search with debounce for performance
- Filter panel that can collapse on mobile

**Accessibility:**
- Semantic HTML structure
- ARIA labels for interactive elements
- Keyboard navigation support
- Focus visible states
- Color contrast compliance
- Screen reader friendly status updates
