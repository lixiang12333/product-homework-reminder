import { db, dbError } from '../db';
import { courses, InsertCourse, insertCourseSchema, updateCourseSchema } from '../db/schema';
import { eq, and } from 'drizzle-orm';
import { z } from 'zod';
import { randomUUID } from 'crypto';

type CreateCourseInput = z.infer<typeof insertCourseSchema>;
type UpdateCourseInput = z.infer<typeof updateCourseSchema>;

export class CourseRepository {
  async findAllByUser(userId: string) {
    if (!db) {
      throw new Error('Database connection failed: ' + (dbError?.message || 'Unknown error'));
    }
    return await db.select().from(courses).where(eq(courses.userId, userId));
  }

  async findById(id: string, userId: string) {
    if (!db) {
      throw new Error('Database connection failed: ' + (dbError?.message || 'Unknown error'));
    }
    const [course] = await db
      .select()
      .from(courses)
      .where(and(eq(courses.id, id), eq(courses.userId, userId)));
    return course;
  }

  async create(data: CreateCourseInput) {
    if (!db) {
      throw new Error('Database connection failed: ' + (dbError?.message || 'Unknown error'));
    }
    const [course] = await db
      .insert(courses)
      .values({
        id: randomUUID(),
        userId: data.userId,
        name: data.name,
        emoji: '📚',
        color: 'primary',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .returning();
    return course;
  }

  async update(id: string, userId: string, data: UpdateCourseInput) {
    if (!db) {
      throw new Error('Database connection failed: ' + (dbError?.message || 'Unknown error'));
    }
    const [course] = await db
      .update(courses)
      .set(data as Partial<InsertCourse>)
      .where(and(eq(courses.id, id), eq(courses.userId, userId)))
      .returning();
    return course;
  }

  async delete(id: string, userId: string) {
    if (!db) {
      throw new Error('Database connection failed: ' + (dbError?.message || 'Unknown error'));
    }
    const result = await db
      .delete(courses)
      .where(and(eq(courses.id, id), eq(courses.userId, userId)))
      .returning();
    return result.length > 0;
  }
}

export const courseRepository = new CourseRepository();
