import express from 'express';
import { Quiz, QuizAttempt } from '../models/Quiz.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/quizzes
router.get('/', protect, async (req, res, next) => {
  try {
    const quizzes = await Quiz.find().sort({ createdAt: -1 });
    res.json(quizzes);
  } catch (err) {
    next(err);
  }
});

// POST /api/quizzes
router.post('/', protect, authorize('teacher', 'admin'), async (req, res, next) => {
  try {
    const created = await Quiz.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// GET /api/quizzes/attempts
router.get('/attempts', protect, async (req, res, next) => {
  try {
    const filter = req.user.role === 'student' ? { studentId: req.user._id } : {};
    const attempts = await QuizAttempt.find(filter).sort({ createdAt: -1 });
    res.json(attempts);
  } catch (err) {
    next(err);
  }
});

// POST /api/quizzes/:id/attempt
router.post('/:id/attempt', protect, authorize('student'), async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const { answers = {}, score: bodyScore, correctCount: bodyCorrect, totalQuestions: bodyTotal, percentage: bodyPct } = req.body;

    let score = bodyScore;
    let correctCount = bodyCorrect;
    let totalQuestions = bodyTotal || quiz.questions.length;
    let percentage = bodyPct;

    if (score === undefined) {
      const perQuestionMarks = quiz.totalMarks / quiz.questions.length;
      correctCount = 0;
      quiz.questions.forEach((q) => {
        if (answers[q._id.toString()] === q.correctIndex) {
          correctCount += 1;
        }
      });
      score = Math.round(correctCount * perQuestionMarks);
      percentage = Math.round((score / quiz.totalMarks) * 100);
    }

    const attempt = await QuizAttempt.create({
      quizId: quiz._id,
      studentId: req.user._id,
      score,
      totalMarks: quiz.totalMarks,
      correctCount,
      totalQuestions,
      percentage,
    });

    res.status(201).json(attempt);
  } catch (err) {
    next(err);
  }
});

export default router;
