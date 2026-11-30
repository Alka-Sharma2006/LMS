import { memo } from 'react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { Badge, getRoleTone } from '../common/Badge';
import { capitalizeWords, getInitials } from '../../utils/helpers';

export const FacultyRow = memo(function FacultyRow({
  faculty,
  onView,
  onEdit,
  onDelete,
  canManage = false,
}) {
  return (
    <tr className="transition-colors hover:bg-slate-50/80">
      <td className="whitespace-nowrap px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">
            {getInitials(faculty.name)}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-slate-900">{capitalizeWords(faculty.name)}</p>
            <p className="text-xs text-slate-500">{faculty.email}</p>
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs uppercase text-slate-700">
        {faculty.employeeId || '—'}
      </td>
      <td className="whitespace-nowrap px-5 py-3.5 text-slate-700">
        {capitalizeWords(faculty.department)}
      </td>
      <td className="whitespace-nowrap px-5 py-3.5 text-slate-700">
        {capitalizeWords(faculty.specialization)}
      </td>
      <td className="whitespace-nowrap px-5 py-3.5 text-slate-700">
        {faculty.experience ?? 0} yrs
      </td>
      <td className="whitespace-nowrap px-5 py-3.5">
        <Badge tone={getRoleTone(faculty.role)}>
          {capitalizeWords(faculty.role || 'faculty')}
        </Badge>
      </td>
      <td className="whitespace-nowrap px-5 py-3.5 text-right">
        <div className="inline-flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => onView?.(faculty)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
            title="View faculty details"
            aria-label="View faculty details"
          >
            <Eye className="h-4 w-4" />
          </button>
          {canManage && (
            <>
              <button
                type="button"
                onClick={() => onEdit?.(faculty)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                title="Edit faculty"
                aria-label="Edit faculty"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(faculty)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                title="Delete faculty"
                aria-label="Delete faculty"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
});
