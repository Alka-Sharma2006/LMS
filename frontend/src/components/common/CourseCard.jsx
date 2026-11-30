import { memo } from 'react';
import { BookOpen, Building2, Eye, Pencil, Trash2 } from 'lucide-react';
import { Badge } from './Badge';
import { capitalizeWords } from '../../utils/helpers';

export const CourseCard = memo(function CourseCard({
  course,
  onView,
  onEdit,
  onDelete,
  canManage = false,
}) {
  return (
    <div className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-indigo-200 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-2">
          <Badge tone="indigo" className="uppercase tracking-wide">
            {course.courseCode}
          </Badge>
          <Badge tone="slate">Sem {course.semester}</Badge>
        </div>

        <h3 className="mt-3 line-clamp-1 text-base font-semibold text-slate-900 group-hover:text-indigo-700">
          {capitalizeWords(course.courseName)}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
          {course.description}
        </p>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Building2 className="h-3.5 w-3.5 text-slate-400" />
            {capitalizeWords(course.department)}
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onView?.(course)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
              title="View course details"
            >
              <Eye className="h-3.5 w-3.5" />
              View
            </button>
            {canManage && (
              <>
                <button
                  type="button"
                  onClick={() => onEdit?.(course)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                  title="Edit course"
                  aria-label="Edit course"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete?.(course)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                  title="Delete course"
                  aria-label="Delete course"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

export function CourseMiniTile({ course, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick?.(course)}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-indigo-200 hover:bg-indigo-50/30"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <BookOpen className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">
            {capitalizeWords(course.courseName)}
          </p>
          <p className="truncate text-xs text-slate-500">
            {String(course.courseCode || '').toUpperCase()} • {capitalizeWords(course.department)}
          </p>
        </div>
      </div>
      <Badge tone="slate">Sem {course.semester}</Badge>
    </button>
  );
}
