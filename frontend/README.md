# EduCore LMS — Frontend

A modern, responsive, role-based Learning Management System (LMS) frontend built with **React**, **Vite**, **Tailwind CSS**, **React Router DOM**, **TanStack Query**, **Axios**, **React Hook Form**, and **Lucide React**, integrated with the existing Node.js / Express / MongoDB / JWT backend.

---

## Tech Stack

- **Framework:** React 19 + Vite 6 (JavaScript)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing:** React Router DOM v7 with `React.lazy` code splitting
- **Server State:** TanStack Query v5 (caching, mutations, query invalidation)
- **HTTP Client:** Axios with request/response interceptors
- **Forms & Validation:** React Hook Form
- **Auth State:** React Context API (`AuthContext`)
- **Icons:** Lucide React

---

## Folder Structure

```text
frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── api/
│   │   ├── axiosInstance.js     # Centralized Axios instance with cookie credentials
│   │   ├── authApi.js           # /login, /faculty-login, /logout, /me
│   │   ├── studentApi.js        # Student CRUD services
│   │   ├── facultyApi.js        # Faculty CRUD services
│   │   └── courseApi.js         # Course CRUD services
│   ├── components/
│   │   ├── common/              # Badge, Button, Card, ConfirmModal, CourseCard, EmptyState, ErrorState, Loader, Modal, Skeleton
│   │   ├── forms/               # FormField, StudentForm, FacultyForm, CourseForm, ProfileForm
│   │   ├── layout/              # Navbar, Sidebar
│   │   └── tables/              # DataTable, Pagination, StudentRow, FacultyRow
│   ├── context/
│   │   ├── AuthContext.jsx      # Global auth user, role, cookie session, login/logout
│   │   └── ToastContext.jsx     # Notification toasts
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useCourses.js
│   │   ├── useDebounce.js
│   │   ├── useFaculty.js
│   │   ├── useStudents.js
│   │   └── useToast.js
│   ├── layouts/
│   │   └── DashboardLayout.jsx
│   ├── pages/
│   │   ├── admin/               # AdminDashboardPage, StudentsManagePage, StudentDetailPage, FacultyManagePage, FacultyDetailPage, CoursesManagePage
│   │   ├── auth/                # LoginPage, RegisterStudentPage
│   │   ├── faculty/             # FacultyDashboardPage, FacultyCoursesPage, FacultyStudentsPage
│   │   ├── shared/              # CourseDetailPage, ProfilePage, UnauthorizedPage, NotFoundPage
│   │   └── student/             # StudentDashboardPage, StudentCoursesPage
│   ├── routes/
│   │   ├── AppRoutes.jsx        # Role-protected lazy routes
│   │   ├── PrivateRoute.jsx
│   │   └── RoleRoute.jsx
│   ├── utils/
│   │   ├── constants.js
│   │   ├── helpers.js
│   │   └── permissions.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

---

## Prerequisites

- Node.js `>= 18` (tested on Node `v24.16.0`)
- Running backend server from the repository root (`http://localhost:5000`)

---

## Installation & Configuration

1. **Install frontend dependencies:**

```bash
cd frontend
npm install
```

2. **Configure environment variables:**

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Development `.env`:

```env
VITE_API_BASE_URL=/api/auth
```

The Vite development server proxies `/api/*` to `http://localhost:5000`. Production builds use `.env.production`, which points to `https://lms-3yx0.onrender.com/api/auth`. If configuring the frontend service directly in Render, set `VITE_API_BASE_URL` to that same backend URL.

For the backend Render service, set `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `FRONTEND_URL=https://lms-1-et44.onrender.com`, and the service-provided `PORT`. Do not put backend secrets in frontend variables. Production CORS accepts only the configured frontend origin and credentials; the HTTP-only `lms_token` cookie is secure in production. The frontend and backend Render subdomains are same-site, so the existing `SameSite=Lax` cookie policy is appropriate.

---

## Running the Application

1. **Start the backend** (in the project root):

```bash
npm run dev
```

2. **Start the frontend** (in `frontend/`):

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173`.

3. **Production build & preview:**

```bash
cd frontend
npm run build
npm run preview
```

---

## User Roles & Capabilities

### 1. Admin (`/admin`)
- Dashboard metrics (Total Students, Faculty & Staff, Total Courses, Departments) and recent activity
- Full Student Management: List, search, filter, sort, paginate, create (`POST /api/auth/students`), view, edit (`PUT /api/auth/student/:id`), delete (`DELETE /api/auth/student/:id`)
- Full Faculty Management: List, search, filter, sort, paginate, create (`POST /api/auth/faculty`), view, edit (`PUT /api/auth/faculty/:id`), delete (`DELETE /api/auth/faculty/:id`)
- Course Management: Search, filter, paginate, create (`POST /api/auth/course`), view, edit (`PUT /api/auth/course/:id`), delete (`DELETE /api/auth/course/:id`)
- Profile Management

### 2. Faculty (`/faculty`)
- Faculty Dashboard with department courses and student counts
- My Courses (department-scoped and full catalog views) + Course Details with cohort students
- Student Records (read-only view, search, filter, student details)
- Profile Management (`PUT /api/auth/faculty/:id`)

### 3. Student (`/student`)
- Student Dashboard with current semester courses and department instructors
- My Courses (current semester, department, and catalog views) + Course Details with department instructor info
- Profile Management: View academic details and edit permitted personal fields (`name`, `phone`, `dob`, `gender`, `address`) via `PUT /api/auth/me`
- Student Self-Registration (`/register` via `POST /api/auth/register`)

---

## Backend Integration Notes

- Authentication routes are mounted under `/api/auth`. Student login uses `POST /login`; faculty and admin login use `POST /faculty-login`. The server issues the HTTP-only `lms_token` cookie, and `GET /me` resolves student, faculty, and admin accounts.
- `GET /courses` returns `{ message, courses }`. The same endpoint is available to all three roles. Course creation and updates are restricted by the backend to faculty and admin; students have read-only access.
- Empty student, faculty, and course collections are returned as empty arrays in their respective response properties, not as `404` responses.
- Student and faculty CRUD endpoints enforce the role rules declared in `Routes/authRoutes.js`. Course, student, and faculty records are not linked by enrollment or instructor references; the UI derives cohort and department views from department and semester fields.
