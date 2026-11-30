import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import {
  useCreateFaculty,
  useDeleteFaculty,
  useFacultyList,
  useUpdateFaculty,
} from '../../hooks/useFaculty';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../hooks/useToast';
import { PAGE_SIZE } from '../../utils/constants';
import {
  capitalizeWords,
  getErrorMessage,
  normalizeString,
} from '../../utils/helpers';
import { Button } from '../../components/common/Button';
import { PageHeader } from '../../components/common/Card';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { ErrorState } from '../../components/common/ErrorState';
import { Modal } from '../../components/common/Modal';
import { TableSkeleton } from '../../components/common/Skeleton';
import { DataTable } from '../../components/tables/DataTable';
import { FacultyRow } from '../../components/tables/FacultyRow';
import { FacultyForm } from '../../components/forms/FacultyForm';

const COLUMNS = [
  { key: 'name', label: 'Faculty Member', sortable: true },
  { key: 'employeeId', label: 'Employee ID', sortable: true },
  { key: 'department', label: 'Department', sortable: true },
  { key: 'specialization', label: 'Specialization', sortable: true },
  { key: 'experience', label: 'Experience', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'actions', label: 'Actions', className: 'text-right' },
];

export default function FacultyManagePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const { data: faculty = [], isLoading, isError, error, refetch } = useFacultyList();
  const createFaculty = useCreateFaculty();
  const updateFaculty = useUpdateFaculty();
  const deleteFaculty = useDeleteFaculty();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [sortField, setSortField] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState(null);
  const [deletingFaculty, setDeletingFaculty] = useState(null);

  useEffect(() => {
    if (location.state?.openCreateFaculty) {
      setEditingFaculty(null);
      setFormOpen(true);
      navigate(`${location.pathname}${location.search}`, {
        replace: true,
        state: null,
      });
    }
  }, [location.pathname, location.search, location.state, navigate]);

  const departments = useMemo(() => {
    const map = new Map();
    faculty.forEach((f) => {
      if (f.department) {
        const key = normalizeString(f.department);
        if (!map.has(key)) map.set(key, capitalizeWords(f.department));
      }
    });
    return Array.from(map.entries());
  }, [faculty]);

  const filteredAndSorted = useMemo(() => {
    const term = normalizeString(debouncedSearch);
    const filtered = faculty.filter((f) => {
      const matchesDept =
        departmentFilter === 'all' ||
        normalizeString(f.department) === departmentFilter;
      const matchesRole =
        roleFilter === 'all' ||
        normalizeString(f.role) === roleFilter;
      if (!matchesDept || !matchesRole) return false;
      if (!term) return true;
      return (
        normalizeString(f.name).includes(term) ||
        normalizeString(f.email).includes(term) ||
        normalizeString(f.employeeId).includes(term) ||
        normalizeString(f.specialization).includes(term) ||
        normalizeString(f.department).includes(term)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortField === 'experience') {
        const diff = Number(a.experience ?? 0) - Number(b.experience ?? 0);
        return sortDirection === 'asc' ? diff : -diff;
      }
      const comparison = String(a[sortField] ?? '').localeCompare(
        String(b[sortField] ?? ''),
        undefined,
        { numeric: true, sensitivity: 'base' }
      );
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [faculty, debouncedSearch, departmentFilter, roleFilter, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedFaculty = useMemo(() => {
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
    (member) => {
      navigate(`/admin/faculty/${member._id}`);
    },
    [navigate]
  );

  const handleEdit = useCallback((member) => {
    setEditingFaculty(member);
    setFormOpen(true);
  }, []);

  const handleDeletePrompt = useCallback((member) => {
    setDeletingFaculty(member);
  }, []);

  const handleFormSubmit = async (payload) => {
    try {
      if (editingFaculty) {
        await updateFaculty.mutateAsync({ id: editingFaculty._id, payload });
        toast.success('Faculty record updated successfully.');
      } else {
        await createFaculty.mutateAsync(payload);
        toast.success('Faculty member added successfully.');
      }
      setFormOpen(false);
      setEditingFaculty(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save faculty record.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingFaculty) return;
    try {
      await deleteFaculty.mutateAsync(deletingFaculty._id);
      toast.success('Faculty member deleted successfully.');
      setDeletingFaculty(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete faculty member.'));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Management"
        description="Manage faculty profiles, specializations, and department assignments."
        actions={
          <Button
            onClick={() => {
              setEditingFaculty(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Faculty
          </Button>
        }
      />

      {isLoading ? (
        <TableSkeleton rows={6} columns={7} />
      ) : isError ? (
        <ErrorState
          title="Unable to load faculty records"
          message={getErrorMessage(error)}
          onRetry={refetch}
        />
      ) : (
        <DataTable
          columns={COLUMNS}
          data={paginatedFaculty}
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search name, email, employee ID..."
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
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                aria-label="Filter by role"
              >
                <option value="all">All Roles</option>
                <option value="faculty">Faculty</option>
                <option value="admin">Admin</option>
              </select>
            </>
          }
          emptyTitle="No faculty members found"
          emptyDescription={
            faculty.length === 0
              ? 'No faculty members are registered yet. Add a faculty member to get started.'
              : 'No faculty records match your search or filter criteria.'
          }
          renderRow={(member) => (
            <FacultyRow
              key={member._id}
              faculty={member}
              onView={handleView}
              onEdit={handleEdit}
              onDelete={handleDeletePrompt}
              canManage
            />
          )}
        />
      )}

      <Modal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingFaculty(null);
        }}
        title={editingFaculty ? 'Edit Faculty Member' : 'Add Faculty Member'}
        description={
          editingFaculty
            ? 'Update faculty details and account role.'
            : 'Create a new faculty account. Admin accounts are created through the backend terminal.'
        }
        size="lg"
      >
        <FacultyForm
          initialData={editingFaculty}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setFormOpen(false);
            setEditingFaculty(null);
          }}
          isSubmitting={createFaculty.isPending || updateFaculty.isPending}
        />
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deletingFaculty)}
        onClose={() => setDeletingFaculty(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Faculty Member"
        message={`Are you sure you want to delete ${capitalizeWords(deletingFaculty?.name)} (${String(deletingFaculty?.employeeId || '').toUpperCase()})? This action cannot be undone.`}
        confirmLabel="Delete Faculty"
        isLoading={deleteFaculty.isPending}
      />
    </div>
  );
}
