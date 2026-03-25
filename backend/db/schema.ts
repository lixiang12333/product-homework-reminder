import { sqliteTable, text, integer, boolean } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';

// ============================================
// Users Table
// ============================================
export const users = sqliteTable('Users', {
  id: text('id')
    .primaryKey()
    .$default(() => uuidv4())
    .notNull(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  createdAt: text('created_at').default(() => new Date().toISOString()).notNull(),
  updatedAt: text('updated_at').default(() => new Date().toISOString()).notNull(),
});

export const insertUserSchema = createInsertSchema(users, {
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const updateUserSchema = insertUserSchema.partial();

export const loginUserSchema = insertUserSchema.pick({
  email: true,
  password: true,
});

export const signupUserSchema = insertUserSchema
  .extend({
    confirmPassword: z
      .string()
      .min(6, 'Confirm password must be at least 6 characters'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type LoginUserInput = z.infer<typeof loginUserSchema>;
export type SignupUserInput = z.infer<typeof signupUserSchema>;

// ============================================
// Uploads Table
// ============================================
export const uploads = sqliteTable('Uploads', {
  id: text('id')
    .primaryKey()
    .$default(() => uuidv4())
    .notNull(),
  fileName: text('file_name').notNull(),
  fileSize: integer('file_size').notNull(),
  fileType: text('file_type').notNull(),
  s3Key: text('s3_key').notNull(),
  s3Url: text('s3_url').notNull(),
  uploadId: text('upload_id'),
  status: text('status').notNull().default('pending'),
  createdAt: text('created_at').default(() => new Date().toISOString()).notNull(),
  updatedAt: text('updated_at').default(() => new Date().toISOString()).notNull(),
});

export const insertUploadSchema = createInsertSchema(uploads, {
  fileName: z.string().min(1, 'File name is required'),
  fileSize: z.number().int().positive('File size must be positive'),
  fileType: z.string().min(1, 'File type is required'),
  s3Key: z.string().min(1, 'S3 key is required'),
  s3Url: z.string().url('Invalid S3 URL'),
  uploadId: z.string().optional(),
  status: z.enum(['pending', 'uploading', 'completed', 'failed']).optional(),
});

export const updateUploadSchema = insertUploadSchema.partial();

export type Upload = typeof uploads.$inferSelect;
export type InsertUpload = typeof uploads.$inferInsert;

// ============================================
// Courses Table
// ============================================
export const courses = sqliteTable('Courses', {
  id: text('id')
    .primaryKey()
    .$default(() => uuidv4())
    .notNull(),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  emoji: text('emoji').notNull().default('📚'),
  color: text('color').notNull().default('primary'),
  createdAt: text('created_at').default(() => new Date().toISOString()).notNull(),
  updatedAt: text('updated_at').default(() => new Date().toISOString()).notNull(),
});

export const insertCourseSchema = createInsertSchema(courses, {
  userId: z.string().min(1, 'User ID is required'),
  name: z.string().min(1, 'Course name is required'),
  emoji: z.string().optional(),
  color: z.string().optional(),
});

export const updateCourseSchema = insertCourseSchema.partial();

export type Course = typeof courses.$inferSelect;
export type InsertCourse = typeof courses.$inferInsert;

// ============================================
// Assignments Table
// ============================================
export const assignments = sqliteTable('Assignments', {
  id: text('id')
    .primaryKey()
    .$default(() => uuidv4())
    .notNull(),
  userId: text('user_id').notNull(),
  courseId: text('course_id').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  deadline: text('deadline').notNull(),
  priority: text('priority').notNull().default('medium'),
  completed: integer('completed').notNull().default(0),
  completedAt: text('completed_at'),
  createdAt: text('created_at').default(() => new Date().toISOString()).notNull(),
  updatedAt: text('updated_at').default(() => new Date().toISOString()).notNull(),
});

export const insertAssignmentSchema = createInsertSchema(assignments, {
  userId: z.string().min(1, 'User ID is required'),
  courseId: z.string().min(1, 'Course ID is required'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  deadline: z.string(),
  priority: z.enum(['high', 'medium', 'low']).optional(),
  completed: z.number().optional(),
});

export const updateAssignmentSchema = insertAssignmentSchema.partial();

export type Assignment = typeof assignments.$inferSelect;
export type InsertAssignment = typeof assignments.$inferInsert;
