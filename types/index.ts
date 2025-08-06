export interface Student {
  id: string;
  studentId: string;
  fullName: string;
  dateOfBirth: string;
  gender: 'male' | 'female';
  address: string;
  phoneNumber: string;
  email: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  assignedClass: string;
  enrollmentDate: string;
  status: 'active' | 'inactive' | 'graduated';
  profileImage?: string;
}

export interface Teacher {
  id: string;
  teacherId: string;
  fullName: string;
  dateOfBirth: string;
  gender: 'male' | 'female';
  address: string;
  phoneNumber: string;
  email: string;
  subject: string;
  qualification: string;
  experience: string;
  salary: number;
  joinDate: string;
  status: 'active' | 'inactive';
  profileImage?: string;
}

export interface SchoolClass {
  id: string;
  className: string;
  classNumber: string;
  capacity: number;
  currentStudents: number;
  classTeacher: string;
  room: string;
  schedule: string;
  academicYear: string;
  status: 'active' | 'inactive';
}

export interface Subject {
  id: string;
  subjectName: string;
  subjectCode: string;
  description: string;
  credits: number;
  status: 'active' | 'inactive';
}

export interface ClassSubjects {
  [className: string]: Subject[];
}

export interface AttendanceRecord {
  id: string;
  personId: string;
  date: string;
  status: 'present' | 'absent';
  type: 'student' | 'teacher';
  markedAt: string;
}

export interface FeePayment {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  amount: number;
  month: string;
  year: number;
  paymentDate: string;
  status: 'paid' | 'unpaid';
  paymentMethod: string;
  receiptNumber: string;
}

export interface StudentHistory {
  id: string;
  studentId: string;
  studentName: string;
  action: 'promoted' | 'graduated' | 'transferred';
  fromClass: string;
  toClass?: string;
  academicYear: string;
  date: string;
  reason?: string;
  notes?: string;
}

export interface ExamData {
  id: string;
  className: string;
  examName: string;
  startDate: string;
  startTime?: string;
  subject?: string;
  room?: string;
  hours: number;
}

export interface ExamResult {
  id: string;
  className: string;
  studentId: string;
  studentName: string;
  examName: string;
  subjects: Array<{
    name: string;
    mark: number;
  }>;
  totalMarks: number;
  averageMark: number;
}

export interface SystemSettings {
  schoolName: string;
  systemTitle: string;
  primaryColor: string;
  accentColor: string;
  sidebarColor: string;
  theme: string;
}

export interface NotificationContextType {
  showNotification: (message: string, type: 'success' | 'error' | 'info') => void;
}

export interface ThemeContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export interface FinanceTransaction {
    id: string;
    date: string;
    description: string;
    type: 'income' | 'expense';
    amount: number;
    studentId?: string;
}

export interface AcademicRecord {
    id: string;
    studentId: string;
    studentName: string;
    academicYear: string;
    fromClass: string;
    toClass: string;
    status: 'promoted' | 'graduated' | 'repeated';
    finalGrade: number;
    rank: number;
    date: string;
    notes?: string;
}
