import mongoose from 'mongoose';

const resultSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    registrationId: { type: String, required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    courseCode: { type: String, required: true },
    courseTitle: { type: String, required: true },
    semester: { type: Number, required: true },
    midterm: { type: Number, default: 0 },
    sessional: { type: Number, default: 0 },
    finalExam: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    grade: { type: String, default: 'F' },
    gpa: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Result', resultSchema);
