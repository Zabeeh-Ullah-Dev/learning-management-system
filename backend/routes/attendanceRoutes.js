import express from 'express';
import Attendance from '../models/Attendance.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/attendance
router.get('/', protect, async (req, res, next) => {
  try {
    const sessions = await Attendance.find().sort({ date: -1 }).lean();
    if (req.user.role === 'student') {
      const uid = req.user._id.toString();
      const filtered = sessions.map((s) => ({
        ...s,
        records: s.records && s.records[uid] ? { [uid]: s.records[uid] } : {},
      }));
      return res.json(filtered);
    }
    res.json(sessions);
  } catch (err) {
    next(err);
  }
});

// POST /api/attendance
router.post('/', protect, authorize('teacher', 'admin'), async (req, res, next) => {
  try {
    const { courseId, date } = req.body;
    const session = await Attendance.findOneAndUpdate(
      { courseId, date },
      req.body,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.status(201).json(session);
  } catch (err) {
    next(err);
  }
});

export default router;
