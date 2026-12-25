import express from 'express';
import Result from '../models/Result.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

const calculateGradeAndGpa = (totalMarks) => {
  const score = Number(totalMarks);
  if (score >= 90) return { grade: 'A+', gpa: 4.0 };
  if (score >= 85) return { grade: 'A', gpa: 4.0 };
  if (score >= 80) return { grade: 'A-', gpa: 3.7 };
  if (score >= 75) return { grade: 'B+', gpa: 3.3 };
  if (score >= 70) return { grade: 'B', gpa: 3.0 };
  if (score >= 65) return { grade: 'B-', gpa: 2.7 };
  if (score >= 60) return { grade: 'C+', gpa: 2.3 };
  if (score >= 55) return { grade: 'C', gpa: 2.0 };
  if (score >= 50) return { grade: 'D', gpa: 1.5 };
  return { grade: 'F', gpa: 0.0 };
};

// GET /api/results
router.get('/', protect, async (req, res, next) => {
  try {
    const filter = req.user.role === 'student' ? { studentId: req.user._id } : {};
    const list = await Result.find(filter).sort({ courseCode: 1 });
    res.json(list);
  } catch (err) {
    next(err);
  }
});

// PUT /api/results/:id
router.put('/:id', protect, authorize('teacher', 'admin'), async (req, res, next) => {
  try {
    const midterm = Number(req.body.midterm || 0);
    const sessional = Number(req.body.sessional || 0);
    const finalExam = Number(req.body.finalExam || 0);
    const total = midterm + sessional + finalExam;
    const { grade, gpa } = calculateGradeAndGpa(total);

    const updated = await Result.findByIdAndUpdate(
      req.params.id,
      { midterm, sessional, finalExam, total, grade, gpa },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Result not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
