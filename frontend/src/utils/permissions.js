import { ROLES } from './constants';

export function getDashboardPath(role) {
  switch (role) {
    case ROLES.ADMIN:
      return '/admin';
    case ROLES.FACULTY:
      return '/faculty';
    case ROLES.STUDENT:
      return '/student';
    default:
      return '/login';
  }
}

export function isAdmin(role) {
  return role === ROLES.ADMIN;
}

export function isFaculty(role) {
  return role === ROLES.FACULTY;
}

export function isStudent(role) {
  return role === ROLES.STUDENT;
}

export function canManageStudents(role) {
  return role === ROLES.ADMIN || role === ROLES.FACULTY;
}

export function canManageFaculty(role) {
  return role === ROLES.ADMIN;
}

export function canManageCourses(role) {
  return role === ROLES.ADMIN || role === ROLES.FACULTY;
}
