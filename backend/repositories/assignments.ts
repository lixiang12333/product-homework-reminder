import { db, dbError } from '../db';
import { assignments, InsertAssignment, insertAssignmentSchema, updateAssignmentSchema } from '../db/schema';
import { eq, and, asc } from 'drizzle-orm';
import { z } from 'zod';
import { randomUUID } from 'crypto';

type CreateAssignmentInput = z.infer<typeof insertAssignmentSchema>;
type UpdateAssignmentInput = z.infer<typeof updateAssignmentSchema>;

export class AssignmentRepository {
  async findAllByUser(userId: string) {
    if (!db) {
      throw new Error('Database connection failed: ' + (dbError?.message || 'Unknown error'));
    }
    return await db
      .select()
      .from(assignments)
      .where(eq(assignments.userId, userId))
      .orderBy(asc(assignments.deadline));
  }

  async findById(id: string, userId: string) {
    if (!db) {
      throw new Error('Database connection failed: ' + (dbError?.message || 'Unknown error'));
    }
    const [assignment] = await db
      .select()
      .from(assignments)
      .where(and(eq(assignments.id, id), eq(assignments.userId, userId)));
    return assignment;
  }

  async create(data: CreateAssignmentInput) {
    if (!db) {
      throw new Error('Database connection failed: ' + (dbError?.message || 'Unknown error'));
    }
    const now = new Date().toISOString();
    const [assignment] = await db
      .insert(assignments)
      .values({
        id: randomUUID(),
        userId: data.userId,
        courseId: data.courseId,
        title: data.title,
        description: data.description || null,
        deadline: data.deadline,
        priority: data.priority || 'medium',
        completed: data.completed || 0,
        completedAt: data.completedAt || null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    return assignment;
  }

  async update(id: string, userId: string, data: UpdateAssignmentInput) {
    if (!db) {
      throw new Error('Database connection failed: ' + (dbError?.message || 'Unknown error'));
    }
    const [assignment] = await db
      .update(assignments)
      .set(data as Partial<InsertAssignment>)
      .where(and(eq(assignments.id, id), eq(assignments.userId, userId)))
      .returning();
    return assignment;
  }

  async delete(id: string, userId: string) {
    if (!db) {
      throw new Error('Database connection failed: ' + (dbError?.message || 'Unknown error'));
    }
    const result = await db
      .delete(assignments)
      .where(and(eq(assignments.id, id), eq(assignments.userId, userId)))
      .returning();
    return result.length > 0;
  }

  async toggleComplete(id: string, userId: string, completed: boolean) {
    if (!db) {
      throw new Error('Database connection failed: ' + (dbError?.message || 'Unknown error'));
    }
    const [assignment] = await db
      .update(assignments)
      .set({
        completed,
        completedAt: completed ? new Date().toISOString() : null,
      } as Partial<InsertAssignment>)
      .where(and(eq(assignments.id, id), eq(assignments.userId, userId)))
      .returning();
    return assignment;
  }
}

export const assignmentRepository = new AssignmentRepository();
