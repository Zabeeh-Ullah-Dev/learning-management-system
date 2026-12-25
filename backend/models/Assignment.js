import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    registrationId: { type: String, required: true },
    fileName: { type: String, required: true },
    notes: { type: String, default: '' },
    submittedAt: { type: String, default: () => new Date().toISOString().slice(0, 16).replace('T', ' ') },
    status: { type: String, enum: ['Submitted', 'Graded'], default: 'Submitted' },
    marks: { type: Number, default: null },
    feedback: { type: String, default: '' },
  },
  { timestamps: true }
);

const assignmentSchema = new mongoose.Schema(
  {
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    courseCode: { type: String, required: true },
    courseTitle: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    dueDate: { type: String, required: true },
    maxMarks: { type: Number, default: 20 },
    createdBy: { type: String, required: true },
    submissions: [submissionSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Assignment', assignmentSchema);
