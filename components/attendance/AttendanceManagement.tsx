'use client';

import { useState, useEffect } from 'react';
import { Calendar, Users, CheckCircle, XCircle, Clock, Search } from 'lucide-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useNotification } from '@/components/providers/NotificationProvider';
import { Student, Teacher, SchoolClass, AttendanceRecord } from '@/types';

export default function AttendanceManagement() {
  const [students] = useLocalStorage<Student[]>('students', []);
  const [teachers] = useLocalStorage<Teacher[]>('teachers', []);
  const [classes] = useLocalStorage<SchoolClass[]>('schoolClasses', []);
  const [attendanceRecords, setAttendanceRecords] = useLocalStorage<AttendanceRecord[]>('attendanceRecords', []);
  const [activeTab, setActiveTab] = useState<'students' | 'teachers'>('students');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const { showNotification } = useNotification();

  const filteredStudents = students.filter(student => {
    const matchesClass = !selectedClass || student.assignedClass === selectedClass;
    const matchesSearch = !searchTerm || 
      student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.studentId.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesClass && matchesSearch;
  });

  const filteredTeachers = teachers.filter(teacher => {
    const matchesSearch = !searchTerm || 
      teacher.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.teacherId.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getAttendanceStatus = (personId: string, date: string, type: 'student' | 'teacher') => {
    const record = attendanceRecords.find(
      r => r.personId === personId && r.date === date && r.type === type
    );
    return record?.status || 'absent';
  };

  const markAttendance = (personId: string, status: 'present' | 'absent', type: 'student' | 'teacher') => {
    const existingRecordIndex = attendanceRecords.findIndex(
      r => r.personId === personId && r.date === selectedDate && r.type === type
    );

    if (existingRecordIndex >= 0) {
      const updatedRecords = [...attendanceRecords];
      updatedRecords[existingRecordIndex] = {
        ...updatedRecords[existingRecordIndex],
        status,
        markedAt: new Date().toISOString()
      };
      setAttendanceRecords(updatedRecords);
    } else {
      const newRecord: AttendanceRecord = {
        id: Date.now().toString(),
        personId,
        date: selectedDate,
        status,
        type,
        markedAt: new Date().toISOString()
      };
      setAttendanceRecords(prev => [...prev, newRecord]);
    }

    showNotification(`Attendance marked as ${status}`, 'success');
  };

  // Calculate statistics
  const todayRecords = attendanceRecords.filter(r => r.date === selectedDate);
  const studentRecords = todayRecords.filter(r => r.type === 'student');
  const teacherRecords = todayRecords.filter(r => r.type === 'teacher');

  const studentStats = {
    total: filteredStudents.length,
    present: studentRecords.filter(r => r.status === 'present').length,
    absent: studentRecords.filter(r => r.status === 'absent').length,
    percentage: filteredStudents.length > 0 
      ? ((studentRecords.filter(r => r.status === 'present').length / filteredStudents.length) * 100).toFixed(1)
      : '0'
  };

  const teacherStats = {
    total: filteredTeachers.length,
    present: teacherRecords.filter(r => r.status === 'present').length,
    absent: teacherRecords.filter(r => r.status === 'absent').length,
    percentage: filteredTeachers.length > 0 
      ? ((teacherRecords.filter(r => r.status === 'present').length / filteredTeachers.length) * 100).toFixed(1)
      : '0'
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Attendance Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Track daily attendance for students and teachers</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Students Present</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {activeTab === 'students' ? studentStats.present : teacherStats.present}
              </p>
              <p className="text-sm text-gray-500">
                {activeTab === 'students' ? `${studentStats.percentage}%` : `${teacherStats.percentage}%`}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Absent Today</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {activeTab === 'students' ? studentStats.absent : teacherStats.absent}
              </p>
              <p className="text-sm text-gray-500">
                {activeTab === 'students' 
                  ? `${(100 - parseFloat(studentStats.percentage)).toFixed(1)}%`
                  : `${(100 - parseFloat(teacherStats.percentage)).toFixed(1)}%`
                }
              </p>
            </div>
            <XCircle className="w-8 h-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total {activeTab === 'students' ? 'Students' : 'Teachers'}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {activeTab === 'students' ? studentStats.total : teacherStats.total}
              </p>
              <p className="text-sm text-gray-500">Registered</p>
            </div>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Attendance Rate</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {activeTab === 'students' ? studentStats.percentage : teacherStats.percentage}%
              </p>
              <p className="text-sm text-gray-500">Today</p>
            </div>
            <Clock className="w-8 h-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8 px-6">
            <button 
              onClick={() => setActiveTab('students')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'students' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Mark Student Attendance
            </button>
            <button 
              onClick={() => setActiveTab('teachers')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'teachers' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Mark Teacher Attendance
            </button>
          </nav>
        </div>

        <div className="p-6">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            {activeTab === 'students' && (
              <div className="flex-1">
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
            )}

            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Select Date *
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={`Search ${activeTab}...`}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Student Attendance */}
          {activeTab === 'students' && (
            <div>
              {!selectedClass ? (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Select a Class</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Please select a class to view and mark student attendance.
                  </p>
                </div>
              ) : filteredStudents.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Students Found</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    No students found in {selectedClass}. Please add students to this class first.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Student ID</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Student Name</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Class</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Status</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((student) => {
                        const status = getAttendanceStatus(student.id, selectedDate, 'student');
                        return (
                          <tr key={student.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="py-3 px-4 text-gray-900 dark:text-white">{student.studentId}</td>
                            <td className="py-3 px-4 text-gray-900 dark:text-white">{student.fullName}</td>
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{student.assignedClass}</td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                status === 'present' 
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                              }`}>
                                {status === 'present' ? 'Present' : 'Absent'}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => markAttendance(student.id, 'present', 'student')}
                                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                                    status === 'present'
                                      ? 'bg-green-600 text-white'
                                      : 'bg-gray-200 text-gray-700 hover:bg-green-100 hover:text-green-700'
                                  }`}
                                >
                                  Present
                                </button>
                                <button
                                  onClick={() => markAttendance(student.id, 'absent', 'student')}
                                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                                    status === 'absent'
                                      ? 'bg-red-600 text-white'
                                      : 'bg-gray-200 text-gray-700 hover:bg-red-100 hover:text-red-700'
                                  }`}
                                >
                                  Absent
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Teacher Attendance */}
          {activeTab === 'teachers' && (
            <div>
              {filteredTeachers.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Teachers Found</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {searchTerm ? 'No teachers match your search criteria.' : 'No teachers registered yet. Please add teachers first.'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Teacher ID</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Teacher Name</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Subject</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Status</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTeachers.map((teacher) => {
                        const status = getAttendanceStatus(teacher.id, selectedDate, 'teacher');
                        return (
                          <tr key={teacher.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="py-3 px-4 text-gray-900 dark:text-white">{teacher.teacherId}</td>
                            <td className="py-3 px-4 text-gray-900 dark:text-white">{teacher.fullName}</td>
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{teacher.subject}</td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                status === 'present' 
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                              }`}>
                                {status === 'present' ? 'Present' : 'Absent'}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => markAttendance(teacher.id, 'present', 'teacher')}
                                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                                    status === 'present'
                                      ? 'bg-green-600 text-white'
                                      : 'bg-gray-200 text-gray-700 hover:bg-green-100 hover:text-green-700'
                                  }`}
                                >
                                  Present
                                </button>
                                <button
                                  onClick={() => markAttendance(teacher.id, 'absent', 'teacher')}
                                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                                    status === 'absent'
                                      ? 'bg-red-600 text-white'
                                      : 'bg-gray-200 text-gray-700 hover:bg-red-100 hover:text-red-700'
                                  }`}
                                >
                                  Absent
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
