import express from 'express';
import User from '../models/User.js';
import Assignment from '../models/Assignment.js';
import { Quiz } from '../models/Quiz.js';
import { Announcement } from '../models/AcademicModels.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

const buildUserNotifications = async () => {
  const [announcements, assignments, quizzes] = await Promise.all([
    Announcement.find().sort({ createdAt: -1 }),
    Assignment.find().sort({ createdAt: -1 }),
    Quiz.find().sort({ createdAt: -1 }),
  ]);

  const formatCreated = (item, fallback) =>
    item.createdAt ? new Date(item.createdAt).toISOString().slice(0, 10) : fallback || 'Recent';

  return [
    ...announcements.map((a) => ({
      id: `notif-ann-${a._id}`,
      title: a.title,
      detail: `${a.category} notice by ${a.author}`,
      date: a.date || formatCreated(a),
      type: 'announcement',
      link: '/student/announcements',
    })),
    ...assignments.map((asg) => ({
      id: `notif-asg-${asg._id}`,
      title: `Assignment: ${asg.title}`,
      detail: `${asg.courseCode} • Due ${asg.dueDate}`,
      date: formatCreated(asg, asg.dueDate),
      type: 'assignment',
      link: '/student/assignments',
    })),
    ...quizzes.map((q) => ({
      id: `notif-quiz-${q._id}`,
      title: `Quiz: ${q.title}`,
      detail: `${q.courseCode} • ${q.durationMinutes} mins • Due ${q.dueDate}`,
      date: formatCreated(q, q.dueDate),
      type: 'quiz',
      link: '/student/quizzes',
    })),
  ];
};

// GET /api/notifications
router.get('/', protect, async (req, res, next) => {
  try {
    const notifications = await buildUserNotifications();
    const readIds = req.user.readNotificationIds || [];
    const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;
    res.json({ notifications, readIds, unreadCount });
  } catch (err) {
    next(err);
  }
});

// PUT /api/notifications/read
router.put('/read', protect, async (req, res, next) => {
  try {
    const { notificationId, all } = req.body;
    const notifications = await buildUserNotifications();
    const user = await User.findById(req.user._id);

    if (all) {
      user.readNotificationIds = notifications.map((n) => n.id);
    } else if (notificationId) {
      const current = user.readNotificationIds || [];
      if (!current.includes(notificationId)) {
        user.readNotificationIds = [...current, notificationId];
      }
    }

    await user.save();
    const readIds = user.readNotificationIds || [];
    const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;
    res.json({ readIds, unreadCount });
  } catch (err) {
    next(err);
  }
});

export default router;
