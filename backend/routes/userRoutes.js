import express from 'express';
import User from '../models/User.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

const SAFE_FIELDS = '-password -tokenVersion -readNotificationIds -__v';

const sanitize = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.password;
  delete obj.tokenVersion;
  delete obj.readNotificationIds;
  delete obj.__v;
  return obj;
};

// GET /api/users/students
router.get('/students', protect, authorize('admin', 'teacher'), async (req, res, next) => {
  try {
    const students = await User.find({ role: 'student' }).select(SAFE_FIELDS).sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    next(err);
  }
});

// POST /api/users/students
router.post('/students', protect, authorize('admin'), async (req, res, next) => {
  try {
    if (!req.body.password || String(req.body.password).length < 8) {
      return res.status(400).json({ message: 'A password of at least 8 characters is required' });
    }
    const created = await User.create({
      ...req.body,
      role: 'student',
      password: req.body.password,
    });
    res.status(201).json(sanitize(created));
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/students/:id
router.put('/students/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const updated = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'student' },
      req.body,
      { new: true }
    ).select(SAFE_FIELDS);
    if (!updated) return res.status(404).json({ message: 'Student not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/users/students/:id
router.delete('/students/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    await User.findOneAndDelete({ _id: req.params.id, role: 'student' });
    res.json({ message: 'Student removed' });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/teachers
router.get('/teachers', protect, authorize('admin', 'teacher'), async (req, res, next) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select(SAFE_FIELDS).sort({ createdAt: -1 });
    res.json(teachers);
  } catch (err) {
    next(err);
  }
});

// POST /api/users/teachers
router.post('/teachers', protect, authorize('admin'), async (req, res, next) => {
  try {
    if (!req.body.password || String(req.body.password).length < 8) {
      return res.status(400).json({ message: 'A password of at least 8 characters is required' });
    }
    const created = await User.create({
      ...req.body,
      role: 'teacher',
      password: req.body.password,
    });
    res.status(201).json(sanitize(created));
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/teachers/:id
router.put('/teachers/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const updated = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'teacher' },
      req.body,
      { new: true }
    ).select(SAFE_FIELDS);
    if (!updated) return res.status(404).json({ message: 'Teacher not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/users/teachers/:id
router.delete('/teachers/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    await User.findOneAndDelete({ _id: req.params.id, role: 'teacher' });
    res.json({ message: 'Teacher removed' });
  } catch (err) {
    next(err);
  }
});

export default router;
