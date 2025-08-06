'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Filter, GraduationCap, TrendingUp, Users, Calendar } from 'lucide-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useNotification } from '@/components/providers/NotificationProvider';
import { Student, AcademicRecord, SchoolClass } from '@/types';

export default function StudentHistory() {
  const [students, setStudents] = useLocalStorage<Student[]>('students', []);
  const [classes] = useLocalStorage<SchoolClass[]>('schoolClasses', []);
  const [academicRecords, setAcademicRecords] = useLocalStorage<AcademicRecord[]>('academicRecords', []);
  const [searchTerm, setSearchTerm] = useState('');
  const [showPromoteForm, setShowPromoteForm] = useState(false);
  const [filters, setFilters] = useState({
    academicYear: '',
    fromClass: '',
    status: ''
  });
  const { showNotification } = useNotification();

  const [promoteFormData, setPromoteFormData] = useState({
    studentId: '',
    academicYear: new Date().getFullYear().toString(),
    fromClass: '',
    toClass: '',
    status: 'promoted' as 'promoted' | 'graduated' | 'repeated',
    finalGrade: '',
    notes: ''
  });

  // Calculate statistics
  const totalGraduated = academicRecords.filter(r => r.status === 'graduated').length;
  const totalPromoted = academicRecords.filter(r => r.status === 'promoted').length;
  const academicYears = [...new Set(academicRecords.map(r => r.academicYear))];
  const totalRecords = academicRecords.length;

  // Class completion statistics
  const classStats = classes.map(cls => {
    const completed = academicRecords.filter(r => r.fromClass === cls.className).length;
    const current = students.filter(s => s.assignedClass === cls.className).length;
    return { className: cls.className, completed, current };
  });

  const filteredRecords = academicRecords.filter(record => {
    const matchesSearch = record.studentName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesYear = !filters.academicYear || record.academicYear === filters.academicYear;
    const matchesClass = !filters.fromClass || record.fromClass === filters.fromClass;
    const matchesStatus = !filters.status || record.status === filters.status;
    
    return matchesSearch && matchesYear && matchesClass && matchesStatus;
  });

  const handlePromoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!promoteFormData.studentId || !promoteFormData.finalGrade) {
      showNotification('Please fill in all required fields', 'error');
      return;
    }

    const student = students.find(s => s.id === promoteFormData.studentId);
    if (!student) {
      showNotification('Student not found', 'error');
      return;
    }

    // Use student's current class as fromClass
    const studentCurrentClass = student.assignedClass || 'No Class';

    // Calculate rank (simplified - based on final grade)
    const sameClassRecords = academicRecords.filter(r => 
      r.fromClass === studentCurrentClass && 
      r.academicYear === promoteFormData.academicYear
    );
    const rank = sameClassRecords.filter(r => r.finalGrade > parseFloat(promoteFormData.finalGrade)).length + 1;

    const newRecord: AcademicRecord = {
      id: Date.now().toString(),
      studentId: promoteFormData.studentId,
      studentName: student.fullName,
      academicYear: promoteFormData.academicYear,
      fromClass: studentCurrentClass,
      toClass: promoteFormData.toClass || (promoteFormData.status === 'graduated' ? 'Graduated' : studentCurrentClass),
      status: promoteFormData.status,
      finalGrade: parseFloat(promoteFormData.finalGrade),
      rank,
      date: new Date().toISOString().split('T')[0],
      notes: promoteFormData.notes
    };

    setAcademicRecords(prev => [...prev, newRecord]);
    
    // Update student's class if promoted
    if (promoteFormData.status === 'promoted' && promoteFormData.toClass) {
      const updatedStudents = students.map(s => 
        s.id === promoteFormData.studentId 
          ? { ...s, assignedClass: promoteFormData.toClass }
          : s
      );
      setStudents(updatedStudents);
      showNotification(`Student promoted to ${promoteFormData.toClass} successfully!`, 'success');
    } else if (promoteFormData.status === 'graduated') {
      // Remove student from current class (they've graduated)
      const updatedStudents = students.map(s => 
        s.id === promoteFormData.studentId 
          ? { ...s, assignedClass: 'Graduated' }
          : s
      );
      setStudents(updatedStudents);
      showNotification(`Student graduated successfully!`, 'success');
    } else {
      showNotification(`Student ${promoteFormData.status} successfully!`, 'success');
    }

    resetPromoteForm();
  };

  const resetPromoteForm = () => {
    setPromoteFormData({
      studentId: '',
      academicYear: new Date().getFullYear().toString(),
      fromClass: '',
      toClass: '',
      status: 'promoted',
      finalGrade: '',
      notes: ''
    });
    setShowPromoteForm(false);
  };

  const clearFilters = () => {
    setFilters({
      academicYear: '',
      fromClass: '',
      status: ''
    });
  };

  // Get the selected student's current class for display
  const selectedStudent = students.find(s => s.id === promoteFormData.studentId);
  const selectedStudentClass = selectedStudent?.assignedClass || 'No Class';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Student Academic History</h1>
          <p className="text-gray-600 dark:text-gray-400">Track student progression and graduation records</p>
        </div>
        <button
          onClick={() => setShowPromoteForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Promote/Graduate Student
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Graduated</p>
              <p className="text-2xl font-bold text-green-600">{totalGraduated}</p>
              <p className="text-sm text-gray-500">Class 12 Graduates</p>
            </div>
            <GraduationCap className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Promoted</p>
              <p className="text-2xl font-bold text-blue-600">{totalPromoted}</p>
              <p className="text-sm text-gray-500">Academic Years</p>
            </div>
            <TrendingUp className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Academic Years</p>
              <p className="text-2xl font-bold text-purple-600">{academicYears.length}</p>
              <p className="text-sm text-gray-500">Total Records</p>
            </div>
            <Calendar className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Records</p>
              <p className="text-2xl font-bold text-indigo-600">{totalRecords}</p>
              <p className="text-sm text-gray-500">All Time</p>
            </div>
            <Users className="w-8 h-8 text-indigo-500" />
          </div>
        </div>
      </div>

      {/* Class Completion Statistics */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Class Completion Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {classStats.map((stat) => (
            <div key={stat.className} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 dark:text-white">{stat.className}</h3>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Completed:</span>
                  <span className="font-medium text-green-600">{stat.completed}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Current:</span>
                  <span className="font-medium text-blue-600">{stat.current}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Promote/Graduate Form */}
      {showPromoteForm && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Promote/Graduate Student</h2>
          
          <form onSubmit={handlePromoteSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Select Student *
                </label>
                <select
                  value={promoteFormData.studentId}
                  onChange={(e) => setPromoteFormData(prev => ({ ...prev, studentId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  required
                >
                  <option value="">-- Select Student --</option>
                  {students
                    .filter(student => student.assignedClass && student.assignedClass !== 'Graduated')
                    .map(student => (
                      <option key={student.id} value={student.id}>
                        {student.fullName} ({student.assignedClass || 'No Class'})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Current Class
                </label>
                <input
                  type="text"
                  value={selectedStudentClass}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400"
                  placeholder="Select student first"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Academic Year *
                </label>
                <input
                  type="text"
                  value={promoteFormData.academicYear}
                  onChange={(e) => setPromoteFormData(prev => ({ ...prev, academicYear: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="2024"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Status *
                </label>
                <select
                  value={promoteFormData.status}
                  onChange={(e) => setPromoteFormData(prev => ({ ...prev, status: e.target.value as 'promoted' | 'graduated' | 'repeated' }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  required
                >
                  <option value="promoted">Promoted</option>
                  <option value="graduated">Graduated</option>
                  <option value="repeated">Repeated</option>
                </select>
              </div>

              {promoteFormData.status === 'promoted' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    To Class *
                  </label>
                  <select
                    value={promoteFormData.toClass}
                    onChange={(e) => setPromoteFormData(prev => ({ ...prev, toClass: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    required
                  >
                    <option value="">-- Select Next Class --</option>
                    {classes.map(cls => (
                      <option key={cls.id} value={cls.className}>
                        {cls.className} ({cls.classNumber})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Final Grade *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={promoteFormData.finalGrade}
                  onChange={(e) => setPromoteFormData(prev => ({ ...prev, finalGrade: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Notes
              </label>
              <textarea
                value={promoteFormData.notes}
                onChange={(e) => setPromoteFormData(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="Additional notes about the student's performance..."
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Save Record
              </button>
              <button
                type="button"
                onClick={resetPromoteForm}
                className="bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Filter Records</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Academic Year
            </label>
            <select
              value={filters.academicYear}
              onChange={(e) => setFilters(prev => ({ ...prev, academicYear: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Years</option>
              {academicYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              From Class
            </label>
            <select
              value={filters.fromClass}
              onChange={(e) => setFilters(prev => ({ ...prev, fromClass: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Classes</option>
              {classes.map(cls => (
                <option key={cls.id} value={cls.className}>
                  {cls.className} ({cls.classNumber})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Statuses</option>
              <option value="promoted">Promoted</option>
              <option value="graduated">Graduated</option>
              <option value="repeated">Repeated</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={clearFilters}
              className="w-full bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Academic Records Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Academic Records ({filteredRecords.length})
          </h2>
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Student</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Academic Year</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Class Progression</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Status</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Final Grade</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Rank</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Date</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Notes</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No academic records found. Promote or graduate students to see their history.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => (
                  <tr key={record.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="py-3 px-4 text-gray-900 dark:text-white">{record.studentName}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{record.academicYear}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                      {record.fromClass} → {record.toClass}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        record.status === 'promoted' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                        record.status === 'graduated' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                      }`}>
                        {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{record.finalGrade.toFixed(1)}%</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">#{record.rank}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{record.date}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300 max-w-xs truncate">
                      {record.notes || 'No notes'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
