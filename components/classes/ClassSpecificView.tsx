'use client';

import { useState, useEffect } from 'react';
import { Save, Trash2, Plus } from 'lucide-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useNotification } from '@/components/providers/NotificationProvider';
import { SchoolClass, Teacher, ClassSubjects, Subject } from '@/types';

interface ClassSpecificViewProps {
  classNumber: number | null;
}

export default function ClassSpecificView({ classNumber }: ClassSpecificViewProps) {
  const [classes] = useLocalStorage<SchoolClass[]>('schoolClasses', []);
  const [teachers] = useLocalStorage<Teacher[]>('teachers', []);
  const [classSubjects, setClassSubjects] = useLocalStorage<ClassSubjects>('classSubjects', {});
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const { showNotification } = useNotification();

  const currentClass = classes.find(c => parseInt(c.classNumber) === classNumber);
  const className = currentClass?.className || `Class ${classNumber}`;
  
  // Determine number of subjects based on class level
  const getSubjectCount = (classNum: number) => {
    if (classNum >= 1 && classNum <= 4) return 4;
    if (classNum >= 5 && classNum <= 6) return 5;
    if (classNum >= 7 && classNum <= 8) return 8;
    if (classNum >= 9 && classNum <= 12) return 12;
    return 4;
  };

  const subjectCount = classNumber ? getSubjectCount(classNumber) : 4;

  useEffect(() => {
    if (currentClass) {
      const existingSubjects = classSubjects[currentClass.className] || [];
      const initialSubjects = Array.from({ length: subjectCount }, (_, i) => 
        existingSubjects[i] || { subjectName: '', teacherPhone: '' }
      );
      setSubjects(initialSubjects);
    }
  }, [currentClass, classSubjects, subjectCount]);

  const handleSubjectChange = (index: number, field: keyof Subject, value: string) => {
    setSubjects(prev => prev.map((subject, i) => 
      i === index ? { ...subject, [field]: value } : subject
    ));
  };

  const handleSave = () => {
    if (!currentClass) return;

    const validSubjects = subjects.filter(s => s.subjectName.trim() !== '');
    
    setClassSubjects(prev => ({
      ...prev,
      [currentClass.className]: validSubjects
    }));

    showNotification(`Subjects for ${className} saved successfully!`, 'success');
  };

  const handleClearAll = () => {
    if (confirm(`Are you sure you want to clear all subjects for ${className}?`)) {
      const emptySubjects = Array.from({ length: subjectCount }, () => ({ subjectName: '', teacherPhone: '' }));
      setSubjects(emptySubjects);
      
      if (currentClass) {
        setClassSubjects(prev => ({
          ...prev,
          [currentClass.className]: []
        }));
      }
      
      showNotification(`All subjects for ${className} cleared!`, 'success');
    }
  };

  if (!classNumber) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Class Details</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Select a specific class (e.g., Class 1, Class 2) from the sidebar under "Classes" to view its details.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {className} Details
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage subjects for {className} (Number: {classNumber})
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Subjects for {className}
          </h2>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Save className="w-4 h-4" />
              Save Subjects
            </button>
            <button
              onClick={handleClearAll}
              className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Clear All
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {subjects.map((subject, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Subject {index + 1}
                </label>
                <input
                  type="text"
                  value={subject.subjectName}
                  onChange={(e) => handleSubjectChange(index, 'subjectName', e.target.value)}
                  placeholder="Enter Subject Name"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Assign Teacher
                </label>
                <select
                  value={subject.teacherPhone}
                  onChange={(e) => handleSubjectChange(index, 'teacherPhone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                >
                  <option value="">-- Select Teacher --</option>
                  {teachers.map(teacher => (
                    <option key={teacher.id} value={teacher.phone}>
                      {teacher.fullName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>

        {subjects.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No subjects configured for this class yet.
          </div>
        )}
      </div>
    </div>
  );
}
