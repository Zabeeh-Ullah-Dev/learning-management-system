import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: { type: String, enum: ['PDF', 'Notes', 'Video'], default: 'PDF' },
    size: String,
    duration: String,
    description: String,
    uploadedAt: { type: String, default: () => new Date().toISOString().slice(0, 10) },
  },
  { timestamps: true }
);

const courseSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    department: { type: String, required: true },
    semester: { type: Number, required: true },
    creditHours: { type: Number, default: 3 },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    teacherName: { type: String, required: true },
    classId: { type: String },
    enrolledStudentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    progress: { type: Number, default: 0, min: 0, max: 100 },
    thumbnailColor: { type: String, default: 'from-emerald-700 to-emerald-900' },
    description: { type: String, required: true },
    materials: [materialSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Course', courseSchema);
