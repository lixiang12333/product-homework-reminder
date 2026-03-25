import React from 'react';
import type { Course } from '@/types';

interface CourseCardProps {
  course: Course;
  pendingAssignments: number;
  totalAssignments: number;
  onEdit: (course: Course) => void;
  onDelete: (id: string) => void;
  onViewAssignments: (courseId: string) => void;
}

const COURSE_ICON_BG: Record<string, string> = {
  primary: 'bg-indigo-500/20',
  accent: 'bg-yellow-500/20',
  success: 'bg-green-500/20',
  secondary: 'bg-violet-500/20',
  warning: 'bg-orange-500/20',
};

const CourseCard: React.FC<CourseCardProps> = ({
  course,
  pendingAssignments,
  totalAssignments,
  onEdit,
  onDelete,
  onViewAssignments,
}) => {
  const completedAssignments = totalAssignments - pendingAssignments;
  const completionPercentage = totalAssignments > 0 ? Math.round((completedAssignments / totalAssignments) * 100) : 0;

  return (
    <div 
      className="rounded-2xl p-5 sm:p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
      style={{ background: 'oklch(0.208 0.024 264)', border: '1px solid oklch(0.28 0.025 264)' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${COURSE_ICON_BG[course.color] || 'bg-indigo-500/20'}`}>
          {course.emoji}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(course)}
            className="text-xs px-2 py-1 rounded-lg transition-colors duration-200"
            style={{ color: 'oklch(0.62 0.02 248)', background: 'oklch(0.28 0.025 264)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'oklch(0.585 0.22 264)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'oklch(0.62 0.02 248)')}
          >
            编辑
          </button>
          <button
            onClick={() => onDelete(course.id)}
            className="text-xs px-2 py-1 rounded-lg transition-colors duration-200"
            style={{ color: 'oklch(0.62 0.02 248)', background: 'oklch(0.28 0.025 264)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'oklch(0.7 0.2 27)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'oklch(0.62 0.02 248)')}
          >
            删除
          </button>
        </div>
      </div>
      <h3 className="text-base font-bold mb-1">{course.name}</h3>
      <p className="text-sm mb-4" style={{ color: 'oklch(0.62 0.02 248)' }}>
        {totalAssignments} 个作业 · {completedAssignments} 已完成
      </p>
      {totalAssignments > 0 && (
        <div>
          <div className="flex justify-between text-xs mb-1" style={{ color: 'oklch(0.62 0.02 248)' }}>
            <span>完成进度</span>
            <span>{completionPercentage}%</span>
          </div>
          <div className="rounded-full h-2" style={{ background: 'oklch(0.28 0.025 264)' }}>
            <div
              className="h-2 rounded-full transition-all duration-500"
              style={{ width: `${completionPercentage}%`, background: 'oklch(0.585 0.22 264)' }}
            />
          </div>
        </div>
      )}
      <button
        onClick={() => onViewAssignments(course.id)}
        className="mt-4 w-full text-sm py-2 rounded-xl transition-all duration-200"
        style={{ background: 'oklch(0.585 0.22 264 / 0.15)', color: 'oklch(0.585 0.22 264)' }}
      >
        查看作业
      </button>
    </div>
  );
};

export default React.memo(CourseCard);
