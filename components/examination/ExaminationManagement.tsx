'use client';

import { useState } from 'react';
import { BookOpen, Calendar, FileText, BarChart3, Plus, Search, Edit, Trash2, Save } from 'lucide-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useNotification } from '@/components/providers/NotificationProvider';
import { SchoolClass, ExamData, ExamResult, Student, ClassSubjects } from '@/types';

export default function ExaminationManagement() {
  const [classes] = useLocalStorage<SchoolClass[]>('schoolClasses', []);
  const [students] = useLocalStorage<Student[]>('students', []);
  const [examData, setExamData] = useLocalStorage<ExamData[]>('examData', []);
  const [examResults, setExamResults] = useLocalStorage<ExamResult[]>('examResultsData', []);
  const [classSubjects] = useLocalStorage<ClassSubjects>('classSubjects', {});
  const [activeTab, setActiveTab] = useState<'timetable' | 'schedule' | 'results' | 'analysis'>('timetable');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedExam, setSelectedExam] = useState('');
  const { showNotification } = useNotification();

  // Timetable state
  const [showAddExam, setShowAddExam] = useState(false);
  const [examForm, setExamForm] = useState({
    className: '',
    examName: '',
    startDate: '',
    startTime: '',
    subject: '',
    room: '',
    hours: ''
  });

  // Schedule state
  const [scheduleClass, setScheduleClass] = useState('');

  // Results state
  const [resultForm, setResultForm] = useState({
    className: '',
    examName: '',
    studentResults: [] as Array<{
      studentId: string;
      studentName: string;
      subjects: Array<{ name: string; mark: number }>;
    }>
  });

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!examForm.className || !examForm.examName || !examForm.startDate || !examForm.startTime || !examForm.subject || !examForm.room || !examForm.hours) {
      showNotification('Please fill in all fields', 'error');
      return;
    }

    const newExam: ExamData = {
      id: Date.now().toString(),
      className: examForm.className,
      examName: examForm.examName,
      startDate: examForm.startDate,
      startTime: examForm.startTime,
      subject: examForm.subject,
      room: examForm.room,
      hours: parseInt(examForm.hours)
    };

    setExamData(prev => [...prev, newExam]);
    showNotification('Exam scheduled successfully!', 'success');
    
    setExamForm({ className: '', examName: '', startDate: '', startTime: '', subject: '', room: '', hours: '' });
    setShowAddExam(false);
  };

  const handleDeleteExam = (examId: string) => {
    if (confirm('Are you sure you want to delete this exam?')) {
      setExamData(prev => prev.filter(e => e.id !== examId));
      showNotification('Exam deleted successfully', 'success');
    }
  };

  const initializeResultForm = (className: string, examName: string) => {
    const classStudents = students.filter(s => s.assignedClass === className);
    const classSubjectsList = classSubjects[className] || [];
    
    // Use class subjects if available, otherwise use default subjects
    const defaultSubjects = classSubjectsList.length > 0 
      ? classSubjectsList.map(s => ({ name: s.subjectName, mark: 0 }))
      : [
          { name: 'Mathematics', mark: 0 },
          { name: 'English', mark: 0 },
          { name: 'Science', mark: 0 },
          { name: 'History', mark: 0 }
        ];

    const studentResults = classStudents.map(student => ({
      studentId: student.id,
      studentName: student.fullName,
      subjects: [...defaultSubjects]
    }));

    setResultForm({
      className,
      examName,
      studentResults
    });
  };

  const handleSaveResults = () => {
    if (!resultForm.className || !resultForm.examName) {
      showNotification('Please select class and exam', 'error');
      return;
    }

    const results = resultForm.studentResults.map(studentResult => {
      const totalMarks = studentResult.subjects.reduce((sum, subject) => sum + subject.mark, 0);
      const averageMark = totalMarks / studentResult.subjects.length;

      return {
        id: `${Date.now()}_${studentResult.studentId}`,
        className: resultForm.className,
        studentId: studentResult.studentId,
        studentName: studentResult.studentName,
        examName: resultForm.examName,
        subjects: studentResult.subjects,
        totalMarks,
        averageMark
      };
    });

    setExamResults(prev => [
      ...prev.filter(r => !(r.className === resultForm.className && r.examName === resultForm.examName)),
      ...results
    ]);

    showNotification('Exam results saved successfully!', 'success');
  };

  const updateStudentMark = (studentIndex: number, subjectIndex: number, mark: number) => {
    setResultForm(prev => ({
      ...prev,
      studentResults: prev.studentResults.map((student, sIndex) => 
        sIndex === studentIndex 
          ? {
              ...student,
              subjects: student.subjects.map((subject, subIndex) => 
                subIndex === subjectIndex ? { ...subject, mark } : subject
              )
            }
          : student
      )
    }));
  };

  // Statistics
  const totalExams = examData.length;
  const totalResults = examResults.length;
  const classesWithTimetables = [...new Set(examData.map(e => e.className))].length;
  const averageScore = examResults.length > 0 
    ? examResults.reduce((sum, r) => sum + r.averageMark, 0) / examResults.length 
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Examination Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage exam schedules, timetables, and results</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Exams</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalExams}</p>
              <p className="text-sm text-gray-500">Scheduled exams</p>
            </div>
            <BookOpen className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Results Recorded</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalResults}</p>
              <p className="text-sm text-gray-500">Student results</p>
            </div>
            <FileText className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Classes with Timetables</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{classesWithTimetables}</p>
              <p className="text-sm text-gray-500">Timetables created</p>
            </div>
            <Calendar className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Average Score</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{averageScore.toFixed(1)}%</p>
              <p className="text-sm text-gray-500">Overall performance</p>
            </div>
            <BarChart3 className="w-8 h-8 text-yellow-500" />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8 px-6">
            <button 
              onClick={() => setActiveTab('timetable')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'timetable' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Timetable
            </button>
            <button 
              onClick={() => setActiveTab('schedule')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'schedule' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Exam Schedule
            </button>
            <button 
              onClick={() => setActiveTab('results')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'results' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Enter Results
            </button>
            <button 
              onClick={() => setActiveTab('analysis')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'analysis' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Results Analysis
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'timetable' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Exam Timetable Management</h3>
                <button
                  onClick={() => setShowAddExam(true)}
                  className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Schedule Exam
                </button>
              </div>

              {showAddExam && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Schedule New Exam</h4>
                  <form onSubmit={handleAddExam} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Select Class *
                        </label>
                        <select
                          value={examForm.className}
                          onChange={(e) => setExamForm(prev => ({ ...prev, className: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        >
                          <option value="">-- Select Class --</option>
                          {classes.map(cls => (
                            <option key={cls.id} value={cls.className}>
                              {cls.className} ({cls.classNumber})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Exam Name *
                        </label>
                        <input
                          type="text"
                          value={examForm.examName}
                          onChange={(e) => setExamForm(prev => ({ ...prev, examName: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          placeholder="e.g., Mid-term Exam, Final Exam"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Start Date *
                        </label>
                        <input
                          type="date"
                          value={examForm.startDate}
                          onChange={(e) => setExamForm(prev => ({ ...prev, startDate: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Start Time *
                        </label>
                        <input
                          type="time"
                          value={examForm.startTime}
                          onChange={(e) => setExamForm(prev => ({ ...prev, startTime: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Subject *
                        </label>
                        <select
                          value={examForm.subject}
                          onChange={(e) => setExamForm(prev => ({ ...prev, subject: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        >
                          <option value="">-- Select Subject --</option>
                          {examForm.className && classSubjects[examForm.className] ? 
                            classSubjects[examForm.className].map((subject, index) => (
                              <option key={index} value={subject.subjectName}>
                                {subject.subjectName}
                              </option>
                            )) : 
                            <>
                              <option value="Mathematics">Mathematics</option>
                              <option value="English">English</option>
                              <option value="Science">Science</option>
                              <option value="History">History</option>
                            </>
                          }
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Room *
                        </label>
                        <input
                          type="text"
                          value={examForm.room}
                          onChange={(e) => setExamForm(prev => ({ ...prev, room: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          placeholder="e.g., Room A1, Hall 1"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Duration (Hours) *
                        </label>
                        <input
                          type="number"
                          value={examForm.hours}
                          onChange={(e) => setExamForm(prev => ({ ...prev, hours: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          placeholder="2"
                          min="1"
                          max="8"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddExam(false)}
                        className="bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Class</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Exam Name</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Subject</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Start Date</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Start Time</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Room</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Duration</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {examData.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center py-8 text-gray-500 dark:text-gray-400">
                          No exams scheduled yet. Click "Schedule Exam" to add one.
                        </td>
                      </tr>
                    ) : (
                      examData.map((exam) => (
                        <tr key={exam.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="py-3 px-4 text-gray-900 dark:text-white">{exam.className}</td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{exam.examName}</td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{exam.subject}</td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{exam.startDate}</td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{exam.startTime}</td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{exam.room}</td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{exam.hours} hours</td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => handleDeleteExam(exam.id)}
                              className="p-1 text-red-600 hover:bg-red-100 dark:hover:bg-red-900 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'schedule' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Exam Schedule View</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Select Class
                  </label>
                  <select
                    value={scheduleClass}
                    onChange={(e) => setScheduleClass(e.target.value)}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">-- All Classes --</option>
                    {classes.map(cls => (
                      <option key={cls.id} value={cls.className}>
                        {cls.className} ({cls.classNumber})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Class</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Exam Name</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Subject</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Start Date</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Start Time</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Room</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {examData
                      .filter(exam => !scheduleClass || exam.className === scheduleClass)
                      .length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-8 text-gray-500 dark:text-gray-400">
                          {scheduleClass 
                            ? `No exams scheduled for ${scheduleClass} yet.`
                            : 'No exams scheduled yet. Use the Timetable tab to schedule exams.'
                          }
                        </td>
                      </tr>
                    ) : (
                      examData
                        .filter(exam => !scheduleClass || exam.className === scheduleClass)
                        .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
                        .map((exam) => (
                          <tr key={exam.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="py-3 px-4 text-gray-900 dark:text-white">{exam.className}</td>
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{exam.examName}</td>
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{exam.subject}</td>
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{exam.startDate}</td>
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{exam.startTime}</td>
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{exam.room}</td>
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{exam.hours} hours</td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'results' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Enter Exam Results</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Select Class *
                  </label>
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">-- Select Class --</option>
                    {classes.map(cls => (
                      <option key={cls.id} value={cls.className}>
                        {cls.className} ({cls.classNumber})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Select Exam *
                  </label>
                  <select
                    value={selectedExam}
                    onChange={(e) => {
                      setSelectedExam(e.target.value);
                      if (e.target.value && selectedClass) {
                        initializeResultForm(selectedClass, e.target.value);
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    disabled={!selectedClass}
                  >
                    <option value="">-- Select Exam --</option>
                    {examData
                      .filter(exam => exam.className === selectedClass)
                      .map(exam => (
                        <option key={exam.id} value={exam.examName}>
                          {exam.examName}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {resultForm.studentResults.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Enter Marks for {selectedClass} - {selectedExam}
                    </h4>
                    <button
                      onClick={handleSaveResults}
                      className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      Save Results
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Student Name</th>
                          {resultForm.studentResults[0]?.subjects.map((subject, index) => (
                            <th key={index} className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">
                              {subject.name}
                            </th>
                          ))}
                          <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Average</th>
                        </tr>
                      </thead>
                      <tbody>
                        {resultForm.studentResults.map((student, studentIndex) => (
                          <tr key={student.studentId} className="border-b border-gray-100 dark:border-gray-700">
                            <td className="py-3 px-4 text-gray-900 dark:text-white">{student.studentName}</td>
                            {student.subjects.map((subject, subjectIndex) => (
                              <td key={subjectIndex} className="py-3 px-4">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={subject.mark}
                                  onChange={(e) => updateStudentMark(studentIndex, subjectIndex, parseInt(e.target.value) || 0)}
                                  className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                                />
                              </td>
                            ))}
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                              {(student.subjects.reduce((sum, s) => sum + s.mark, 0) / student.subjects.length).toFixed(1)}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {selectedClass && selectedExam && resultForm.studentResults.length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No students found in {selectedClass}. Please add students to this class first.
                </div>
              )}
            </div>
          )}

          {activeTab === 'analysis' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Results Analysis</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 dark:text-white">Total Students Examined</h4>
                  <p className="text-2xl font-bold text-blue-600">{examResults.length}</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 dark:text-white">Average Score</h4>
                  <p className="text-2xl font-bold text-green-600">{averageScore.toFixed(1)}%</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 dark:text-white">Pass Rate</h4>
                  <p className="text-2xl font-bold text-purple-600">
                    {examResults.length > 0 
                      ? ((examResults.filter(r => r.averageMark >= 50).length / examResults.length) * 100).toFixed(1)
                      : 0}%
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Student</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Class</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Exam</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Average</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {examResults.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-8 text-gray-500 dark:text-gray-400">
                          No exam results available yet.
                        </td>
                      </tr>
                    ) : (
                      examResults.map((result) => (
                        <tr key={result.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="py-3 px-4 text-gray-900 dark:text-white">{result.studentName}</td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{result.className}</td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{result.examName}</td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{result.averageMark.toFixed(1)}%</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              result.averageMark >= 50 
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}>
                              {result.averageMark >= 50 ? 'Pass' : 'Fail'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
