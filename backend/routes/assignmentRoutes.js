import express from 'express';
import Assignment from '../models/Assignment.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/assignments
router.get('/', protect, async (req, res, next) => {
  try {
    const list = await Assignment.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    next(err);
  }
});

// POST /api/assignments
router.post('/', protect, authorize('teacher', 'admin'), async (req, res, next) => {
  try {
    const created = await Assignment.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

const ALLOWED_EXT = /\.(pdf|doc|docx|zip|txt)$/i;

// POST /api/assignments/:id/submit
router.post('/:id/submit', protect, authorize('student'), async (req, res, next) => {
  try {
    const rawName = String(req.body.fileName || '').trim();
    const safeFileName = rawName.replace(/[/\\]/g, '').replace(/\.\./g, '');
    if (!safeFileName || !ALLOWED_EXT.test(safeFileName)) {
      return res.status(422).json({
        message: 'Invalid file type. Allowed extensions: .pdf, .doc, .docx, .zip, .txt',
      });
    }

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    assignment.submissions = assignment.submissions.filter(
      (s) => s.studentId.toString() !== req.user._id.toString()
    );

    assignment.submissions.unshift({
      studentId: req.user._id,
      studentName: req.user.name,
      registrationId: req.user.registrationId,
      fileName: safeFileName,
      notes: String(req.body.notes || '').trim(),
    });

    await assignment.save();
    res.status(201).json(assignment);
  } catch (err) {
    next(err);
  }
});

// PUT /api/assignments/:id/grade/:submissionId
router.put('/:id/grade/:submissionId', protect, authorize('teacher', 'admin'), async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    const sub = assignment.submissions.id(req.params.submissionId);
    if (!sub) return res.status(404).json({ message: 'Submission not found' });

    sub.marks = Number(req.body.marks);
    sub.feedback = req.body.feedback || '';
    sub.status = 'Graded';

    await assignment.save();
    res.json(assignment);
  } catch (err) {
    next(err);
  }
});

export default router;
