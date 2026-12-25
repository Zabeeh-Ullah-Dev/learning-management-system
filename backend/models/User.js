import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['student', 'teacher', 'admin'], required: true },
    registrationId: { type: String, required: true, unique: true, trim: true },
    department: { type: String, required: true },
    program: { type: String },
    semester: { type: Number },
    classId: { type: String },
    designation: { type: String },
    qualification: { type: String },
    phone: { type: String, default: '' },
    cgpa: { type: String, default: '3.50' },
    avatarInitials: { type: String },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    tokenVersion: { type: Number, default: 0 },
    readNotificationIds: [{ type: String }],
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = function matchPassword(enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);
