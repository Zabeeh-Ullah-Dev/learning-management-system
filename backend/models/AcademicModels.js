import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    code: { type: String, required: true, unique: true, uppercase: true },
    head: { type: String, required: true },
    programs: [{ type: String }],
    totalFaculty: { type: Number, default: 0 },
    totalStudents: { type: Number, default: 0 },
    building: { type: String, default: 'Academic Block' },
  },
  { timestamps: true }
);

const classCohortSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    department: { type: String, required: true },
    semester: { type: Number, required: true },
    section: { type: String, default: 'A' },
    room: { type: String, required: true },
    advisor: { type: String, required: true },
    studentCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const subjectSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    title: { type: String, required: true },
    creditHours: { type: Number, default: 3 },
    department: { type: String, required: true },
    semester: { type: Number, required: true },
  },
  { timestamps: true }
);

const timetableSchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    time: { type: String, required: true },
    subject: { type: String, required: true },
    code: { type: String, required: true },
    teacher: { type: String, required: true },
    room: { type: String, required: true },
    classId: { type: String },
    department: { type: String, required: true },
  },
  { timestamps: true }
);

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    category: { type: String, default: 'Academic' },
    author: { type: String, required: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: { type: String, default: 'admin' },
    date: { type: String, default: () => new Date().toISOString().slice(0, 10) },
    pinned: { type: Boolean, default: false },
    department: { type: String, default: 'All Departments' },
  },
  { timestamps: true }
);

const settingSchema = new mongoose.Schema(
  {
    collegeName: { type: String, default: 'Learning Management System' },
    academicSession: { type: String, default: 'Fall 2026' },
    minAttendancePercentage: { type: Number, default: 75 },
    allowLateSubmissions: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false },
    emailNotifications: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const auditLogSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    actorRole: { type: String, required: true },
    action: { type: String, required: true },
    target: { type: String, required: true },
  },
  { timestamps: true }
);

export const Department = mongoose.model('Department', departmentSchema);
export const ClassCohort = mongoose.model('ClassCohort', classCohortSchema);
export const Subject = mongoose.model('Subject', subjectSchema);
export const Timetable = mongoose.model('Timetable', timetableSchema);
export const Announcement = mongoose.model('Announcement', announcementSchema);
export const Setting = mongoose.model('Setting', settingSchema);
export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
