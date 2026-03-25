import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AssignmentRepository } from '../repositories/assignments';
import { db } from '../db';
import { assignments } from '../db/schema';
import { eq, and } from 'drizzle-orm';

// Mock the database connection
vi.mock('../db', () => ({
  db: {
    select: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    orderBy: vi.fn().mockResolvedValue([]),
    insert: vi.fn().mockReturnThis(),
    values: vi.fn().mockReturnThis(),
    returning: vi.fn().mockResolvedValue([{ id: 'test-id', title: 'Test Assignment' }]),
    update: vi.fn().mockReturnThis(),
    set: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
  },
}));

const assignmentRepo = new AssignmentRepository();

const mockUserId = 'user-123';
const mockAssignment = {
  id: 'assign-123',
  userId: mockUserId,
  courseId: 'course-123',
  title: 'Test Assignment',
  description: 'Test Description',
  deadline: new Date('2023-12-31T23:59:59'),
  priority: 'medium',
  completed: false,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('AssignmentRepository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('findAllByUser', () => {
    it('should return all assignments for a user', async () => {
      const expectedAssignments = [mockAssignment];
      (db.select as any).mockReturnValueOnce({
        from: vi.fn().mockReturnValueOnce({
          where: vi.fn().mockReturnValueOnce({
            orderBy: vi.fn().mockResolvedValueOnce(expectedAssignments),
          }),
        }),
      });

      const result = await assignmentRepo.findAllByUser(mockUserId);

      expect(result).toEqual(expectedAssignments);
      expect(db.select).toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('should return an assignment by id and user id', async () => {
      (db.select as any).mockReturnValueOnce({
        from: vi.fn().mockReturnValueOnce({
          where: vi.fn().mockReturnValueOnce({
            returning: vi.fn().mockResolvedValueOnce([mockAssignment]),
          }),
        }),
      });

      const result = await assignmentRepo.findById(mockAssignment.id, mockUserId);

      expect(result).toEqual(mockAssignment);
    });

    it('should return undefined if assignment not found', async () => {
      (db.select as any).mockReturnValueOnce({
        from: vi.fn().mockReturnValueOnce({
          where: vi.fn().mockReturnValueOnce({
            returning: vi.fn().mockResolvedValueOnce([]),
          }),
        }),
      });

      const result = await assignmentRepo.findById('non-existent-id', mockUserId);

      expect(result).toBeUndefined();
    });
  });

  describe('create', () => {
    it('should create a new assignment', async () => {
      const createData = {
        userId: mockUserId,
        courseId: 'course-123',
        title: 'New Assignment',
        deadline: new Date('2023-12-31T23:59:59'),
      };

      (db.insert as any).mockReturnValueOnce({
        values: vi.fn().mockReturnValueOnce({
          returning: vi.fn().mockResolvedValueOnce([{ ...mockAssignment, ...createData }]),
        }),
      });

      const result = await assignmentRepo.create(createData);

      expect(result).toBeDefined();
      expect(result.title).toBe(createData.title);
    });
  });

  describe('update', () => {
    it('should update an assignment', async () => {
      const updateData = { title: 'Updated Assignment' };

      (db.update as any).mockReturnValueOnce({
        set: vi.fn().mockReturnValueOnce({
          where: vi.fn().mockReturnValueOnce({
            returning: vi.fn().mockResolvedValueOnce([{ ...mockAssignment, ...updateData }]),
          }),
        }),
      });

      const result = await assignmentRepo.update(mockAssignment.id, mockUserId, updateData);

      expect(result).toBeDefined();
      expect(result.title).toBe(updateData.title);
    });

    it('should return undefined if assignment not found', async () => {
      (db.update as any).mockReturnValueOnce({
        set: vi.fn().mockReturnValueOnce({
          where: vi.fn().mockReturnValueOnce({
            returning: vi.fn().mockResolvedValueOnce([]),
          }),
        }),
      });

      const result = await assignmentRepo.update('non-existent-id', mockUserId, { title: 'Updated' });

      expect(result).toBeUndefined();
    });
  });

  describe('delete', () => {
    it('should delete an assignment', async () => {
      (db.delete as any).mockReturnValueOnce({
        where: vi.fn().mockReturnValueOnce({
          returning: vi.fn().mockResolvedValueOnce([mockAssignment]),
        }),
      });

      const result = await assignmentRepo.delete(mockAssignment.id, mockUserId);

      expect(result).toBe(true);
    });

    it('should return false if assignment not found', async () => {
      (db.delete as any).mockReturnValueOnce({
        where: vi.fn().mockReturnValueOnce({
          returning: vi.fn().mockResolvedValueOnce([]),
        }),
      });

      const result = await assignmentRepo.delete('non-existent-id', mockUserId);

      expect(result).toBe(false);
    });
  });

  describe('toggleComplete', () => {
    it('should toggle assignment completion status', async () => {
      const completed = true;

      (db.update as any).mockReturnValueOnce({
        set: vi.fn().mockReturnValueOnce({
          where: vi.fn().mockReturnValueOnce({
            returning: vi.fn().mockResolvedValueOnce([{ ...mockAssignment, completed, completedAt: new Date() }]),
          }),
        }),
      });

      const result = await assignmentRepo.toggleComplete(mockAssignment.id, mockUserId, completed);

      expect(result).toBeDefined();
      expect(result.completed).toBe(completed);
      expect(result.completedAt).toBeDefined();
    });
  });
});
