import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

const signToken = (id, role, tokenVersion = 0) =>
  jwt.sign({ id, role, tokenVersion }, process.env.JWT_SECRET, { expiresIn: '7d' });

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const cookieOptions = (remember = true) => ({
  httpOnly: true,
  // Frontend is on a different vercel.app subdomain (cross-site), so Lax
  // cookies are not sent back; None + Secure is required in production.
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  secure: process.env.NODE_ENV === 'production',
  ...(remember ? { maxAge: 7 * 24 * 60 * 60 * 1000 } : {}),
});

const sanitizeUser = (userDoc) => {
  const obj = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  delete obj.password;
  delete obj.tokenVersion;
  delete obj.readNotificationIds;
  delete obj.__v;
  return obj;
};

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { identifier, password, remember = true } = req.body;
    if (!identifier || !password) {
      return res.status(422).json({ message: 'Identifier and password are required' });
    }

    const cleanId = String(identifier).trim();
    const user = await User.findOne({
      $or: [
        { email: cleanId.toLowerCase() },
        { registrationId: new RegExp(`^${escapeRegex(cleanId)}$`, 'i') },
      ],
    });

    if (!user || !(await user.matchPassword(String(password)))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken(user._id, user.role, user.tokenVersion || 0);
    res.cookie('gdcb_token', token, cookieOptions(remember));

    res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout
router.post('/logout', protect, async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { $inc: { tokenVersion: 1 } });
    res.clearCookie('gdcb_token', {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => {
  res.json(sanitizeUser(req.user));
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res, next) => {
  try {
    const { name, phone, avatarInitials } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      {
        ...(name && { name: String(name).trim() }),
        ...(phone !== undefined && { phone: String(phone).trim() }),
        ...(avatarInitials && { avatarInitials: String(avatarInitials).trim().slice(0, 4) }),
      },
      { new: true }
    );
    res.json(sanitizeUser(updated));
  } catch (err) {
    next(err);
  }
});

// PUT /api/auth/change-password
router.put('/change-password', protect, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(422).json({ message: 'Current and new password are required' });
    }
    const strongPw = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!strongPw.test(String(newPassword))) {
      return res.status(422).json({
        message: 'New password must be at least 8 characters with uppercase, lowercase, and a number',
      });
    }

    const user = await User.findById(req.user._id);
    if (!(await user.matchPassword(String(currentPassword)))) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    user.password = String(newPassword);
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    const freshToken = signToken(user._id, user.role, user.tokenVersion);
    res.cookie('gdcb_token', freshToken, cookieOptions(true));
    res.json({ message: 'Password updated successfully', token: freshToken });
  } catch (err) {
    next(err);
  }
});

export default router;
