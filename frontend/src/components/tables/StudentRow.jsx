import { memo } from 'react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { Badge, getStatusTone } from '../common/Badge';
import { capitalizeWords, getInitials } from '../../utils/helpers';

export const StudentRow = memo(function StudentRow({
  student,
  onView,
  onEdit,
  onDelete,
  canManage = false,
}) {
  return (
    <tr className="transition-colors hover:bg-slate-50/80">
      <td className="whitespace-nowrap px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
            {getInitials(student.name)}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-slate-900">{capitalizeWords(student.name)}</p>
            <p className="text-xs text-slate-500">{student.email}</p>
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-slate-700">
        {student.enrollementNumber || '—'}
      </td>
      <td className="whitespace-nowrap px-5 py-3.5 text-slate-700">
        {capitalizeWords(student.department)}
      </td>
      <td className="whitespace-nowrap px-5 py-3.5 text-slate-700">
        Sem {student.semester || '—'}
      </td>
      <td className="whitespace-nowrap px-5 py-3.5">
        <Badge tone={getStatusTone(student.status)}>
          {capitalizeWords(student.status || 'Active')}
        </Badge>
      </td>
      <td className="whitespace-nowrap px-5 py-3.5 text-right">
        <div className="inline-flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => onView?.(student)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
            title="View student details"
            aria-label="View student details"
          >
            <Eye className="h-4 w-4" />
          </button>
          {canManage && (
            <>
              <button
                type="button"
                onClick={() => onEdit?.(student)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                title="Edit student"
                aria-label="Edit student"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(student)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                title="Delete student"
                aria-label="Delete student"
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
