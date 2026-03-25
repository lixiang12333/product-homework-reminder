import { Router, Response, NextFunction } from 'express';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { assignmentRepository } from '../repositories/assignments';
import { insertAssignmentSchema, updateAssignmentSchema } from '../db/schema';
import { AppError } from '../middleware/errorHandler';
import { z } from 'zod';

const router = Router();

// All routes require authentication
router.use(authenticateJWT);

// GET /api/assignments - Get all assignments for current user
router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const list = await assignmentRepository.findAllByUser(userId);
    res.json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
});

// POST /api/assignments - Create a new assignment
router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const validated = insertAssignmentSchema.parse({ ...req.body, userId });
    const assignment = await assignmentRepository.create(validated);
    res.status(201).json({ success: true, data: assignment });
  } catch (error) {
    next(error);
  }
});

// PUT /api/assignments/:id - Update an assignment
router.put('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const id = req.params.id as string;
    const validated = updateAssignmentSchema.parse(req.body);
    const assignment = await assignmentRepository.update(id, userId, validated);
    if (!assignment) throw new AppError('Assignment not found', 404);
    res.json({ success: true, data: assignment });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/assignments/:id/toggle - Toggle completion status
router.patch('/:id/toggle', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const id = req.params.id as string;
    const { completed } = z.object({ completed: z.boolean() }).parse(req.body);
    const assignment = await assignmentRepository.toggleComplete(id, userId, completed);
    if (!assignment) throw new AppError('Assignment not found', 404);
    res.json({ success: true, data: assignment });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/assignments/:id - Delete an assignment
router.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const id = req.params.id as string;
    const deleted = await assignmentRepository.delete(id, userId);
    if (!deleted) throw new AppError('Assignment not found', 404);
    res.json({ success: true, data: { message: 'Assignment deleted' } });
  } catch (error) {
    next(error);
  }
});

export default router;
