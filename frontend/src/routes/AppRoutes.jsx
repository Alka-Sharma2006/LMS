import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ROLES } from '../utils/constants';
import { getDashboardPath } from '../utils/permissions';
import { Loader } from '../components/common/Loader';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { PrivateRoute } from './PrivateRoute';
import { RoleRoute } from './RoleRoute';

const LoginPage = lazy(() => import('../pages/auth/LoginPage'));

const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'));
const StudentsManagePage = lazy(() => import('../pages/admin/StudentsManagePage'));
const StudentDetailPage = lazy(() => import('../pages/admin/StudentDetailPage'));
const FacultyManagePage = lazy(() => import('../pages/admin/FacultyManagePage'));
const FacultyDetailPage = lazy(() => import('../pages/admin/FacultyDetailPage'));
const CoursesManagePage = lazy(() => import('../pages/admin/CoursesManagePage'));

const FacultyDashboardPage = lazy(() => import('../pages/faculty/FacultyDashboardPage'));
const FacultyCoursesPage = lazy(() => import('../pages/faculty/FacultyCoursesPage'));
const FacultyStudentsPage = lazy(() => import('../pages/faculty/FacultyStudentsPage'));

const StudentDashboardPage = lazy(() => import('../pages/student/StudentDashboardPage'));
const StudentCoursesPage = lazy(() => import('../pages/student/StudentCoursesPage'));

const CourseDetailPage = lazy(() => import('../pages/shared/CourseDetailPage'));
const ProfilePage = lazy(() => import('../pages/shared/ProfilePage'));
const UnauthorizedPage = lazy(() => import('../pages/shared/UnauthorizedPage'));
const NotFoundPage = lazy(() => import('../pages/shared/NotFoundPage'));

function RootRedirect() {
  const { isAuthenticated, isLoading, role } = useAuth();
  if (isLoading) return <Loader fullScreen label="Verifying your session..." />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={getDashboardPath(role)} replace />;
}

export function AppRoutes() {
  return (
    <Suspense fallback={<Loader fullScreen label="Loading page..." />}>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<Navigate to="/login" replace />} />
        <Route path="/register-faculty" element={<Navigate to="/login" replace />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        <Route element={<PrivateRoute />}>
          {/* Admin Routes */}
          <Route element={<RoleRoute allowedRoles={[ROLES.ADMIN]} />}>
            <Route path="/admin" element={<DashboardLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="students" element={<StudentsManagePage />} />
              <Route path="students/:id" element={<StudentDetailPage />} />
              <Route path="faculty" element={<FacultyManagePage />} />
              <Route path="faculty/:id" element={<FacultyDetailPage />} />
              <Route path="courses" element={<CoursesManagePage />} />
              <Route path="courses/:id" element={<CourseDetailPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>
          </Route>

          {/* Faculty Routes */}
          <Route element={<RoleRoute allowedRoles={[ROLES.FACULTY]} />}>
            <Route path="/faculty" element={<DashboardLayout />}>
              <Route index element={<FacultyDashboardPage />} />
              <Route path="courses" element={<FacultyCoursesPage />} />
              <Route path="courses/:id" element={<CourseDetailPage />} />
              <Route path="students" element={<FacultyStudentsPage />} />
              <Route path="students/:id" element={<StudentDetailPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>
          </Route>

          {/* Student Routes */}
          <Route element={<RoleRoute allowedRoles={[ROLES.STUDENT]} />}>
            <Route path="/student" element={<DashboardLayout />}>
              <Route index element={<StudentDashboardPage />} />
              <Route path="courses" element={<StudentCoursesPage />} />
              <Route path="courses/:id" element={<CourseDetailPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
