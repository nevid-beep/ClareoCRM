'use client';

import { LeadStatus, STATUS_LABELS, STATUS_COLORS, STATUS_OPTIONS } from '@/types';

interface StatusBadgeProps {
  status: LeadStatus;
  onChange?: (status: LeadStatus) => void;
  editable?: boolean;
}

export default function StatusBadge({ status, onChange, editable = false }: StatusBadgeProps) {
  const colors = STATUS_COLORS[status];

  if (editable && onChange) {
    return (
      <div className="relative inline-block">
        <div className={`flex items-center gap-1.5 rounded-md border ${colors.border} ${colors.bg} px-2.5 py-1`}>
          <span className={`h-2 w-2 rounded-full ${colors.dot}`} />
          <select
            value={status}
            onChange={(e) => {
              e.stopPropagation();
              onChange(e.target.value as LeadStatus);
            }}
            onClick={(e) => e.stopPropagation()}
            className={`cursor-pointer appearance-none border-none bg-transparent pr-4 text-xs font-semibold outline-none ${colors.text}`}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          <svg
            className={`pointer-events-none absolute right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 ${colors.text}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border ${colors.border} ${colors.bg} px-2.5 py-1 text-xs font-semibold ${colors.text}`}
    >
      <span className={`h-2 w-2 rounded-full ${colors.dot}`} />
      {STATUS_LABELS[status]}
    </span>
  );
}
