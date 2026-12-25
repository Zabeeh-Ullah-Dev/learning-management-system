import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    courseCode: { type: String, required: true },
    courseTitle: { type: String, required: true },
    classId: { type: String },
    records: { type: Map, of: String, default: {} },
  },
  { timestamps: true }
);

attendanceSchema.index({ courseId: 1, date: 1 }, { unique: true });

export default mongoose.model('Attendance', attendanceSchema);
