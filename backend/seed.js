import 'dotenv/config';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Course from './models/Course.js';
import Assignment from './models/Assignment.js';
import { Quiz } from './models/Quiz.js';
import Result from './models/Result.js';
import {
  Announcement,
  ClassCohort,
  Department,
  Setting,
  Subject,
  Timetable,
} from './models/AcademicModels.js';

const requiredSeedPassword = (name) => {
  const value = process.env[name];
  if (!value || value.length < 12) {
    throw new Error(`${name} must be set to a strong password of at least 12 characters before seeding. No default seed password is provided.`);
  }
  return value;
};

const seedPasswords = {
  student: requiredSeedPassword('SEED_STUDENT_PASSWORD'),
  teacher: requiredSeedPassword('SEED_TEACHER_PASSWORD'),
  admin: requiredSeedPassword('SEED_ADMIN_PASSWORD'),
};

const runSeed = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Course.deleteMany({}),
    Assignment.deleteMany({}),
    Quiz.deleteMany({}),
    Result.deleteMany({}),
    Department.deleteMany({}),
    ClassCohort.deleteMany({}),
    Subject.deleteMany({}),
    Timetable.deleteMany({}),
    Announcement.deleteMany({}),
    Setting.deleteMany({}),
  ]);

  const [student, teacher, admin] = await User.create([
    {
      name: 'Muhammad Hamza',
      email: 'student@college.edu.pk',
      password: seedPasswords.student,
      role: 'student',
      registrationId: 'CS-2024-014',
      department: 'Computer Science',
      program: 'BS Computer Science',
      semester: 5,
      phone: '+92 345 9123456',
      cgpa: '3.68',
      avatarInitials: 'MH',
    },
    {
      name: 'Dr. Tariq Mehmood',
      email: 'teacher@college.edu.pk',
      password: seedPasswords.teacher,
      role: 'teacher',
      registrationId: 'EMP-104',
      department: 'Computer Science',
      designation: 'Assistant Professor',
      qualification: 'PhD Computer Science',
      phone: '+92 300 5849201',
      avatarInitials: 'TM',
    },
    {
      name: 'Prof. Sajjad Ahmad',
      email: 'admin@college.edu.pk',
      password: seedPasswords.admin,
      role: 'admin',
      registrationId: 'ADM-001',
      department: 'Administration',
      designation: 'LMS Administrator',
      phone: '+92 333 9210488',
      avatarInitials: 'SA',
    },
  ]);

  await Department.create([
    { name: 'Computer Science', code: 'CS', head: 'Dr. Tariq Mehmood', programs: ['BS Computer Science'], totalFaculty: 0, totalStudents: 0, building: 'Block B' },
    { name: 'Mathematics', code: 'MATH', head: 'Prof. Kamran Yousafzai', programs: ['BS Mathematics'], totalFaculty: 0, totalStudents: 0, building: 'Block A' },
  ]);

  const [bscsClass] = await ClassCohort.create([
    { name: 'BSCS Semester 5', department: 'Computer Science', semester: 5, section: 'A', room: 'Lab-01', advisor: 'Dr. Tariq Mehmood', studentCount: 1 },
  ]);

  await Subject.create([
    { code: 'CS-301', title: 'Data Structures & Algorithms', creditHours: 4, department: 'Computer Science', semester: 5 },
    { code: 'CS-303', title: 'Database Management Systems', creditHours: 4, department: 'Computer Science', semester: 5 },
  ]);

  const course = await Course.create({
    code: 'CS-301',
    title: 'Data Structures & Algorithms',
    department: 'Computer Science',
    semester: 5,
    creditHours: 4,
    teacherId: teacher._id,
    teacherName: teacher.name,
    classId: bscsClass._id.toString(),
    enrolledStudentIds: [student._id],
    progress: 72,
    description: 'Linear and non-linear data structures, trees, graphs, and complexity analysis.',
    materials: [
      { title: 'Week 1: Asymptotic Complexity & Big-O', type: 'PDF', size: '1.8 MB', description: 'Lecture slides.' },
    ],
  });

  await Assignment.create({
    courseId: course._id,
    courseCode: course.code,
    courseTitle: course.title,
    title: 'Assignment 1: Binary Search Tree Implementation',
    description: 'Implement BST insertion, deletion, and traversal.',
    dueDate: '2026-12-28',
    maxMarks: 20,
    createdBy: teacher.name,
  });

  await Quiz.create({
    courseId: course._id,
    courseCode: course.code,
    courseTitle: course.title,
    title: 'Quiz 1: Trees & Graphs',
    durationMinutes: 10,
    totalMarks: 4,
    dueDate: '2026-12-30',
    instructions: ['Each question carries 2 marks.'],
    questions: [
      { question: 'Worst-case search in balanced AVL tree?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], correctIndex: 1 },
      { question: 'Which traversal of BST gives sorted order?', options: ['Pre-order', 'In-order', 'Post-order', 'Level-order'], correctIndex: 1 },
    ],
  });

  await Result.create({
    studentId: student._id,
    studentName: student.name,
    registrationId: student.registrationId,
    courseId: course._id,
    courseCode: course.code,
    courseTitle: course.title,
    semester: 5,
    midterm: 26,
    sessional: 18,
    finalExam: 41,
    total: 85,
    grade: 'A',
    gpa: 4.0,
  });

  await Timetable.create([
    { day: 'Monday', time: '08:30 AM - 09:30 AM', subject: 'Data Structures & Algorithms', code: 'CS-301', teacher: teacher.name, room: 'Lab-01', department: 'Computer Science' },
  ]);

  await Announcement.create([
    {
      title: 'Fall 2026 Mid-Term Examination Schedule Released',
      content: 'All BS degree students (Semesters 1, 3, 5, and 7) are informed that Mid-Term Examinations will commence next month. Roll number slips will be issued by the Examination Cell one week prior to the start date.',
      category: 'Examination',
      author: admin.name,
      authorId: admin._id,
      role: 'admin',
      pinned: true,
    },
  ]);

  await Setting.create({});
  console.log('MongoDB Atlas seed completed!');
  process.exit(0);
};

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
