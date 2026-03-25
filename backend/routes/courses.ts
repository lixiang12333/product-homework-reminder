import { Router, Response, NextFunction } from 'express';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { courseRepository } from '../repositories/courses';
import { insertCourseSchema, updateCourseSchema } from '../db/schema';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// All routes require authentication
router.use(authenticateJWT);

// GET /api/courses - Get all courses for current user
router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const courseList = await courseRepository.findAllByUser(userId);
    res.json({ success: true, data: courseList });
  } catch (error) {
    next(error);
  }
});

// POST /api/courses - Create a new course
router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const validated = insertCourseSchema.parse({ ...req.body, userId });
    const course = await courseRepository.create(validated);
    res.status(201).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
});

// PUT /api/courses/:id - Update a course
router.put('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const id = req.params.id as string;
    const validated = updateCourseSchema.parse(req.body);
    const course = await courseRepository.update(id, userId, validated);
    if (!course) throw new AppError('Course not found', 404);
    res.json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/courses/:id - Delete a course
router.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const id = req.params.id as string;
    const deleted = await courseRepository.delete(id, userId);
    if (!deleted) throw new AppError('Course not found', 404);
    res.json({ success: true, data: { message: 'Course deleted' } });
  } catch (error) {
    next(error);
  }
});

export default router;
