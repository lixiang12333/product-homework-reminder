import React from 'react';
import type { Assignment, Course } from '@/types';

interface AssignmentCardProps {
  assignment: Assignment;
  course: Course | undefined;
  onToggleComplete: (id: string, completed: boolean) => void;
  onEdit: (assignment: Assignment) => void;
  onDelete: (id: string) => void;
}

const getUrgency = (deadline: string, completed: boolean) => {
  if (completed) return 'completed';
  const now = new Date();
  const dl = new Date(deadline);
  const diffHours = (dl.getTime() - now.getTime()) / (1000 * 60 * 60);
  if (diffHours < 0) return 'urgent';
  if (diffHours <= 24) return 'urgent';
  if (diffHours <= 72) return 'warning';
  return 'ok';
};

const formatDeadline = (deadline: string) => {
  const dl = new Date(deadline);
  const now = new Date();
  const diffMs = dl.getTime() - now.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  if (diffMs < 0) return { label: '已逾期', remaining: '已超过截止日期' };

  const month = dl.getMonth() + 1;
  const day = dl.getDate();
  const hour = dl.getHours().toString().padStart(2, '0');
  const min = dl.getMinutes().toString().padStart(2, '0');

  const isToday = dl.toDateString() === now.toDateString();
  const label = isToday ? `今日 ${hour}:${min}` : `${month}月${day}日 ${hour}:${min}`;

  let remaining = '';
  if (diffHours < 1) {
    remaining = `剩余 ${Math.round(diffMs / 60000)}分钟`;
  } else if (diffHours < 24) {
    remaining = `剩余 ${Math.floor(diffHours)}h ${Math.floor(diffHours % 1 * 60)}m`;
  } else {
    remaining = `剩余 ${Math.floor(diffDays)}天`;
  }

  return { label, remaining };
};

const URGENCY_STYLES = {
  urgent: {
    border: 'border-red-500/40 hover:border-red-500/70',
    dot: 'border-red-500',
    badge: 'text-red-400 bg-red-500/15',
    label: '🔴 紧急',
    timeColor: 'text-red-400',
    titleHover: 'group-hover:text-red-400',
    progress: 'bg-red-500',
  },
  warning: {
    border: 'border-yellow-500/30 hover:border-yellow-500/60',
    dot: 'border-yellow-500',
    badge: 'text-yellow-400 bg-yellow-500/15',
    label: '🟡 即将到期',
    timeColor: 'text-yellow-400',
    titleHover: 'group-hover:text-yellow-400',
    progress: 'bg-yellow-500',
  },
  ok: {
    border: 'border-[#353a52] hover:border-green-500/40',
    dot: 'border-green-500',
    badge: 'text-green-400 bg-green-500/15',
    label: '🟢 充裕',
    timeColor: 'text-green-400',
    titleHover: 'group-hover:text-green-400',
    progress: 'bg-green-500',
  },
  completed: {
    border: 'border-[#353a52]/50',
    dot: 'bg-green-500',
    badge: 'text-green-400',
    label: '✅ 已完成',
    timeColor: 'text-[#94a3b8]',
    titleHover: '',
    progress: 'bg-green-500',
  },
};

const PRIORITY_LABELS: Record<string, string> = {
  high: '高优先级',
  medium: '中优先级',
  low: '低优先级',
};

const COURSE_COLOR_STYLES: Record<string, string> = {
  primary: 'text-indigo-400 bg-indigo-500/20',
  accent: 'text-yellow-400 bg-yellow-500/20',
  success: 'text-green-400 bg-green-500/20',
  secondary: 'text-violet-400 bg-violet-500/20',
  warning: 'text-orange-400 bg-orange-500/20',
};

const AssignmentCard: React.FC<AssignmentCardProps> = ({
  assignment,
  course,
  onToggleComplete,
  onEdit,
  onDelete,
}) => {
  const urgency = getUrgency(assignment.deadline, assignment.completed);
  const styles = URGENCY_STYLES[urgency];
  const { label, remaining } = formatDeadline(assignment.deadline);
  const courseColorStyle = COURSE_COLOR_STYLES[course?.color || 'primary'];

  return (
    <div
      className={`group rounded-2xl p-4 sm:p-5 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 ${assignment.completed ? 'opacity-60 hover:opacity-80' : ''}`}
      style={{ background: 'oklch(0.208 0.024 264)', border: `1px solid ${urgency === 'urgent' ? 'oklch(0.577 0.245 27.325 / 0.4)' : urgency === 'warning' ? 'oklch(0.75 0.18 75 / 0.3)' : urgency === 'ok' ? 'oklch(0.28 0.025 264)' : 'oklch(0.28 0.025 264 / 0.5)' }` }}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        {/* Completion Toggle */}
        <button
          onClick={() => onToggleComplete(assignment.id, assignment.completed)}
          className={`mt-0.5 w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center transition-colors duration-200 ${assignment.completed ? '' : `border-2 ${styles.dot} hover:opacity-70`}`}
          style={assignment.completed ? { background: 'oklch(0.55 0.18 145)' } : {}}
        >
          {assignment.completed && (
            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 sm:gap-3 flex-wrap">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${assignment.completed ? 'text-[#94a3b8] bg-[#353a52]/50' : courseColorStyle}`}>
                  {course?.name || '未知课程'}
                </span>
                {!assignment.completed && (
                  <span className={`text-xs font-bold uppercase tracking-wide ${styles.badge.split(' ')[0]}`}>
                    {styles.label}
                  </span>
                )}
                {assignment.completed && <span className="text-xs font-bold text-green-400">✅ 已完成</span>}
              </div>
              <h3 className={`text-sm sm:text-base font-semibold transition-colors duration-200 ${assignment.completed ? 'line-through text-[#94a3b8]' : styles.titleHover}`}>
                {assignment.title}
              </h3>
              {assignment.description && (
                <p className="text-xs sm:text-sm mt-1 line-clamp-2" style={{ color: 'oklch(0.62 0.02 248)' }}>{assignment.description}</p>
              )}
            </div>
            <div className="text-right flex-shrink-0">
              {assignment.completed ? (
                <>
                  <p className="text-sm font-medium" style={{ color: 'oklch(0.62 0.02 248)' }}>{label}</p>
                  <p className="text-xs text-green-400 mt-0.5">按时提交</p>
                </>
              ) : (
                <>
                  <p className={`text-sm font-bold ${styles.timeColor}`}>{label}</p>
                  <p className="text-xs mt-0.5 font-mono" style={{ color: 'oklch(0.62 0.02 248)' }}>{remaining}</p>
                </>
              )}
            </div>
          </div>

          {!assignment.completed && (
            <div className="flex items-center gap-3 mt-3">
              <div className="flex-1 rounded-full h-1.5" style={{ background: 'oklch(0.28 0.025 264)' }}>
                <div
                  className={`h-1.5 rounded-full ${styles.progress}`}
                  style={{ width: urgency === 'urgent' ? '90%' : urgency === 'warning' ? '55%' : '15%' }}
                />
              </div>
              <span className="text-xs" style={{ color: 'oklch(0.62 0.02 248)' }}>{PRIORITY_LABELS[assignment.priority]}</span>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <button
                  onClick={() => onEdit(assignment)}
                  className="text-xs transition-colors duration-200"
                  style={{ color: 'oklch(0.62 0.02 248)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'oklch(0.585 0.22 264)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'oklch(0.62 0.02 248)')}
                >
                  编辑
                </button>
                <button
                  onClick={() => onDelete(assignment.id)}
                  className="text-xs transition-colors duration-200"
                  style={{ color: 'oklch(0.62 0.02 248)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'oklch(0.7 0.2 27)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'oklch(0.62 0.02 248)')}
                >
                  删除
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default React.memo(AssignmentCard);
