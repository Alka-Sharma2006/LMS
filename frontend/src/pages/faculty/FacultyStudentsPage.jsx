import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import {
  useCreateStudent,
  useDeleteStudent,
  useStudents,
  useUpdateStudent,
} from '../../hooks/useStudents';
import { useDebounce } from '../../hooks/useDebounce';
import { PAGE_SIZE, SEMESTERS, STUDENT_STATUSES } from '../../utils/constants';
import {
  capitalizeWords,
  getErrorMessage,
  normalizeString,
} from '../../utils/helpers';
import { Button } from '../../components/common/Button';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { Modal } from '../../components/common/Modal';
import { PageHeader } from '../../components/common/Card';
import { ErrorState } from '../../components/common/ErrorState';
import { TableSkeleton } from '../../components/common/Skeleton';
import { DataTable } from '../../components/tables/DataTable';
import { StudentRow } from '../../components/tables/StudentRow';
import { StudentForm } from '../../components/forms/StudentForm';
import { useToast } from '../../hooks/useToast';

const COLUMNS = [
  { key: 'name', label: 'Student', sortable: true },
  { key: 'enrollementNumber', label: 'Enrollment No.', sortable: true },
  { key: 'department', label: 'Department', sortable: true },
  { key: 'semester', label: 'Semester', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'actions', label: 'Actions', className: 'text-right' },
];

export default function FacultyStudentsPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const { data: students = [], isLoading, isError, error, refetch } = useStudents();
  const createStudent = useCreateStudent();
  const updateStudent = useUpdateStudent();
  const deleteStudent = useDeleteStudent();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);

  const departments = useMemo(() => {
    const map = new Map();
    students.forEach((student) => {
      if (student.department) {
        const key = normalizeString(student.department);
        if (!map.has(key)) map.set(key, capitalizeWords(student.department));
      }
    });
    return Array.from(map.entries());
  }, [students]);

  const filteredAndSorted = useMemo(() => {
    const term = normalizeString(debouncedSearch);

    const filtered = students.filter((s) => {
      if (
        departmentFilter !== 'all' &&
        normalizeString(s.department) !== departmentFilter
      ) {
        return false;
      }
      if (semesterFilter !== 'all' && String(s.semester) !== String(semesterFilter)) {
        return false;
      }
      if (
        statusFilter !== 'all' &&
        normalizeString(s.status || 'Active') !== normalizeString(statusFilter)
      ) {
        return false;
      }
      if (!term) return true;
      return (
        normalizeString(s.name).includes(term) ||
        normalizeString(s.email).includes(term) ||
        normalizeString(s.enrollementNumber).includes(term) ||
        normalizeString(s.department).includes(term)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortField === 'semester') {
        const diff = Number(a.semester ?? 0) - Number(b.semester ?? 0);
        return sortDirection === 'asc' ? diff : -diff;
      }
      const comparison = String(a[sortField] ?? '').localeCompare(
        String(b[sortField] ?? ''),
        undefined,
        { numeric: true, sensitivity: 'base' }
      );
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [
    students,
    departmentFilter,
    semesterFilter,
    statusFilter,
    debouncedSearch,
    sortField,
    sortDirection,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedStudents = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAndSorted.slice(start, start + PAGE_SIZE);
  }, [filteredAndSorted, safePage]);

  const handleSort = useCallback(
    (field) => {
      if (sortField === field) {
        setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortField(field);
        setSortDirection('asc');
      }
      setPage(1);
    },
    [sortField]
  );

  const handleView = useCallback(
    (student) => {
      navigate(`/faculty/students/${student._id}`);
    },
    [navigate]
  );

  const handleEdit = useCallback((student) => {
    setEditingStudent(student);
    setFormOpen(true);
  }, []);

  const handleFormSubmit = async (payload) => {
    try {
      if (editingStudent) {
        await updateStudent.mutateAsync({ id: editingStudent._id, payload });
        toast.success('Student updated successfully.');
      } else {
        await createStudent.mutateAsync(payload);
        toast.success('Student added successfully.');
      }
      setFormOpen(false);
      setEditingStudent(null);
    } catch (saveError) {
      toast.error(getErrorMessage(saveError, 'Failed to save student.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingStudent) return;
    try {
      await deleteStudent.mutateAsync(deletingStudent._id);
      toast.success('Student deleted successfully.');
      setDeletingStudent(null);
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, 'Failed to delete student.'));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Students"
        description="Register students and manage personal, academic, and enrollment details."
        actions={
          <Button
            onClick={() => {
              setEditingStudent(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            + Add New Student
          </Button>
        }
      />

      {isLoading ? (
        <TableSkeleton rows={6} columns={6} />
      ) : isError ? (
        <ErrorState
          title="Unable to load student records"
          message={getErrorMessage(error)}
          onRetry={refetch}
        />
      ) : (
        <DataTable
          columns={COLUMNS}
          data={paginatedStudents}
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search name, email, enrollment..."
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={handleSort}
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={filteredAndSorted.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
          filters={
            <>
              <select
                value={departmentFilter}
                onChange={(e) => {
                  setDepartmentFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                aria-label="Filter by department"
              >
                <option value="all">All Departments</option>
                {departments.map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>

              <select
                value={semesterFilter}
                onChange={(e) => {
                  setSemesterFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                aria-label="Filter by semester"
              >
                <option value="all">All Semesters</option>
                {SEMESTERS.map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                aria-label="Filter by status"
              >
                <option value="all">All Statuses</option>
                {STUDENT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {capitalizeWords(st)}
                  </option>
                ))}
              </select>
            </>
          }
          emptyTitle="No student records found"
          emptyDescription="No students match your current department, semester, or search filters."
          renderRow={(student) => (
            <StudentRow
              key={student._id}
              student={student}
              onView={handleView}
              onEdit={handleEdit}
              onDelete={setDeletingStudent}
              canManage
            />
          )}
        />
      )}

      <Modal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingStudent(null);
        }}
        title={editingStudent ? 'Edit Student' : 'Add New Student'}
        description={
          editingStudent
            ? 'Update this student’s personal, academic, and enrollment information.'
            : 'Fill in personal, academic, and address details to register a student.'
        }
        size="lg"
      >
        <StudentForm
          initialData={editingStudent}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setFormOpen(false);
            setEditingStudent(null);
          }}
          isSubmitting={createStudent.isPending || updateStudent.isPending}
        />
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deletingStudent)}
        onClose={() => setDeletingStudent(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Student"
        message={`Are you sure you want to delete ${capitalizeWords(deletingStudent?.name)} (${deletingStudent?.enrollementNumber})? This action cannot be undone.`}
        confirmLabel="Delete Student"
        isLoading={deleteStudent.isPending}
      />
    </div>
  );
}
