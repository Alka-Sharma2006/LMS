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
│   │   ├── axiosInstance.js     # Centralized Axios instance & error/token interceptors
│   │   ├── authApi.js           # /login, /faculty-login, /register, /me
│   │   ├── studentApi.js        # Student CRUD services
│   │   ├── facultyApi.js        # Faculty CRUD services
│   │   └── courseApi.js         # Course CRUD services
│   ├── components/
│   │   ├── common/              # Badge, Button, Card, ConfirmModal, CourseCard, EmptyState, ErrorState, Loader, Modal, Skeleton
│   │   ├── forms/               # FormField, StudentForm, FacultyForm, CourseForm, ProfileForm
│   │   ├── layout/              # Navbar, Sidebar
│   │   └── tables/              # DataTable, Pagination, StudentRow, FacultyRow
│   ├── context/
│   │   ├── AuthContext.jsx      # Global auth user, role, token verification, login/logout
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

Default `.env`:

```env
VITE_API_BASE_URL=/api/auth
```

> **Note on CORS & Vite Proxy:** The existing backend (`server.js`) does not configure CORS middleware. `vite.config.js` includes a dev proxy forwarding `/api/*` to `http://localhost:5000`, allowing seamless local API requests without modifying the backend. For production deployments, serve the frontend behind a reverse proxy on the same origin or configure CORS on the backend.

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

## Backend Integration Notes & Documented Gaps

Because the backend was kept strictly unmodified, the frontend accommodates and documents these existing backend behaviors:

1. **Course Update Authorization (`Routes/authRoutes.js#L24`):** `PUT /api/auth/course/:id` currently specifies `authorizeRoles("student")` instead of `authorizeRoles("faculty", "admin")`. As a result, updating a course as Admin returns HTTP `403` from the backend until that route middleware is fixed on the backend.
2. **Session Verification (`Controller/authController.js#L185-L202`):** `GET /api/auth/me` only queries the `Student` model. On page refresh, `AuthContext` decodes the JWT `id` and `role` client-side to verify `student` sessions via `GET /api/auth/me` and `faculty`/`admin` sessions via `GET /api/auth/faculty/:id`.
3. **Student Update Fields (`Controller/studentController.js#L115-L133`):** When `role` is `admin` or `faculty`, `updateStudent` only persists `email`, `department`, `semester`, and `status`. When `role` is `student`, `PUT /api/auth/me` updates `name`, `phone`, `dob`, `gender`, and `address`.
4. **Empty Collection Responses:** `GET /students`, `GET /faculty`, and `GET /courses` return HTTP `404` when empty. The API service layer normalizes those `404` responses to `[]` so the UI renders clean empty states.
5. **Course Enrollments & Instructor Links:** `Course`, `Student`, and `Faculty` schemas do not define foreign key references for enrollments or assigned instructors. The frontend derives cohort students and department instructors using `department` (and `semester` for student cohorts).
6. **Faculty Route Protection (`Routes/authRoutes.js#L29-L33`):** Faculty CRUD endpoints do not enforce `validateToken` / `authorizeRoles` on the backend; the frontend restricts Faculty management UI and routes strictly to `admin`.
