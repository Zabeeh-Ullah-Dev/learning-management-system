import express from 'express';
import Course from '../models/Course.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/courses
router.get('/', protect, async (req, res, next) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    next(err);
  }
});

// POST /api/courses
router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const created = await Course.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/courses/:id
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: 'Course deleted' });
  } catch (err) {
    next(err);
  }
});

// POST /api/courses/:id/materials
router.post('/:id/materials', protect, authorize('teacher', 'admin'), async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    if (
      req.user.role === 'teacher' &&
      course.teacherId?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: 'Forbidden: you can only upload materials to your assigned courses',
      });
    }

    course.materials.unshift(req.body);
    await course.save();
    res.status(201).json(course);
  } catch (err) {
    next(err);
  }
});

// PUT /api/courses/:id/enroll
router.put('/:id/enroll', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { studentId } = req.body;
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const exists = course.enrolledStudentIds.some((id) => id.toString() === studentId);
    if (exists) {
      course.enrolledStudentIds = course.enrolledStudentIds.filter(
        (id) => id.toString() !== studentId
      );
    } else {
      course.enrolledStudentIds.push(studentId);
    }
    await course.save();
    res.json(course);
  } catch (err) {
    next(err);
  }
});

export default router;
