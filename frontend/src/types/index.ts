// ============================================
// API Response
// ============================================
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// ============================================
// User
// ============================================
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// Course
// ============================================
export interface Course {
  id: string;
  userId: string;
  name: string;
  emoji: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCourseInput {
  name: string;
  emoji?: string;
  color?: string;
}

// ============================================
// Assignment
// ============================================
export type Priority = 'high' | 'medium' | 'low';
export type UrgencyLevel = 'urgent' | 'warning' | 'ok' | 'completed';

export interface Assignment {
  id: string;
  userId: string;
  courseId: string;
  title: string;
  description?: string | null;
  deadline: string;
  priority: Priority;
  completed: boolean;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AssignmentWithCourse extends Assignment {
  course?: Course;
}

export interface CreateAssignmentInput {
  courseId: string;
  title: string;
  description?: string;
  deadline: string;
  priority?: Priority;
}

export interface UpdateAssignmentInput {
  courseId?: string;
  title?: string;
  description?: string;
  deadline?: string;
  priority?: Priority;
  completed?: boolean;
}

// ============================================
// Stats
// ============================================
export interface AssignmentStats {
  total: number;
  urgent: number;
  warning: number;
  completed: number;
}

// ============================================
// Filter
// ============================================
export type FilterType = 'all' | 'urgent' | 'warning' | 'ok' | 'completed';
