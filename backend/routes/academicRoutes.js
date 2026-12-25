import express from 'express';
import User from '../models/User.js';
import {
  Announcement,
  ClassCohort,
  Department,
  Setting,
  Subject,
  Timetable,
} from '../models/AcademicModels.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Departments (live student & faculty counts from User collection)
router.get('/departments', protect, async (req, res, next) => {
  try {
    const [departments, students, teachers] = await Promise.all([
      Department.find().sort({ name: 1 }).lean(),
      User.find({ role: 'student' }).select('department').lean(),
      User.find({ role: 'teacher' }).select('department').lean(),
    ]);

    const enriched = departments.map((dept) => ({
      ...dept,
      totalStudents: students.filter((s) => s.department === dept.name).length,
      totalFaculty: teachers.filter((t) => t.department === dept.name).length,
    }));

    res.json(enriched);
  } catch (err) {
    next(err);
  }
});

router.post('/departments', protect, authorize('admin'), async (req, res, next) => {
  try {
    res.status(201).json(await Department.create(req.body));
  } catch (err) {
    next(err);
  }
});

router.delete('/departments/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    await Department.findByIdAndDelete(req.params.id);
    res.json({ message: 'Department deleted' });
  } catch (err) {
    next(err);
  }
});

// Classes
router.get('/classes', protect, async (req, res, next) => {
  try {
    res.json(await ClassCohort.find().sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
});

router.post('/classes', protect, authorize('admin'), async (req, res, next) => {
  try {
    res.status(201).json(await ClassCohort.create(req.body));
  } catch (err) {
    next(err);
  }
});

router.delete('/classes/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    await ClassCohort.findByIdAndDelete(req.params.id);
    res.json({ message: 'Class deleted' });
  } catch (err) {
    next(err);
  }
});

// Subjects
router.get('/subjects', protect, async (req, res, next) => {
  try {
    res.json(await Subject.find().sort({ code: 1 }));
  } catch (err) {
    next(err);
  }
});

// Timetable
router.get('/timetable', protect, async (req, res, next) => {
  try {
    res.json(await Timetable.find());
  } catch (err) {
    next(err);
  }
});

// Announcements
router.get('/announcements', protect, async (req, res, next) => {
  try {
    res.json(await Announcement.find().sort({ pinned: -1, createdAt: -1 }));
  } catch (err) {
    next(err);
  }
});

router.post('/announcements', protect, authorize('admin', 'teacher'), async (req, res, next) => {
  try {
    const created = await Announcement.create({
      ...req.body,
      author: req.user.name,
      authorId: req.user._id,
      role: req.user.role,
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.delete('/announcements/:id', protect, authorize('admin', 'teacher'), async (req, res, next) => {
  try {
    const ann = await Announcement.findById(req.params.id);
    if (!ann) return res.status(404).json({ message: 'Announcement not found' });

    if (
      req.user.role !== 'admin' &&
      ann.authorId?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: 'Forbidden: you can only delete announcements you posted',
      });
    }

    await ann.deleteOne();
    res.json({ message: 'Announcement deleted' });
  } catch (err) {
    next(err);
  }
});

// Settings
router.get('/settings', protect, async (req, res, next) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) settings = await Setting.create({});
    res.json(settings);
  } catch (err) {
    next(err);
  }
});

router.put('/settings', protect, authorize('admin'), async (req, res, next) => {
  try {
    const settings = await Setting.findOneAndUpdate({}, req.body, {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    });
    res.json(settings);
  } catch (err) {
    next(err);
  }
});

export default router;
