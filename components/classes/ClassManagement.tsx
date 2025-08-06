'use client';

import { useState } from 'react';
import { Plus, Search, Edit, Trash2, School, BookOpen } from 'lucide-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useNotification } from '@/components/providers/NotificationProvider';
import { SchoolClass, Subject, ClassSubjects } from '@/types';

interface ClassManagementProps {
  onClassSpecificView: (classNumber: number) => void;
}

export default function ClassManagement({ onClassSpecificView }: ClassManagementProps) {
  const [classes, setClasses] = useLocalStorage<SchoolClass[]>('schoolClasses', []);
  const [classSubjects, setClassSubjects] = useLocalStorage<ClassSubjects>('classSubjects', {});
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingClass, setEditingClass] = useState<SchoolClass | null>(null);
  const [activeTab, setActiveTab] = useState<'list' | 'subjects'>('list');
  const { showNotification } = useNotification();

  const [formData, setFormData] = useState({
    className: '',
    classNumber: '',
  });

  const filteredClasses = classes.filter(cls =>
    cls.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cls.classNumber.includes(searchTerm)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.className || !formData.classNumber) {
      showNotification('Class name and number are required', 'error');
      return;
    }

    // Check for duplicates
    const duplicate = classes.find(c => 
      c.id !== editingClass?.id && 
      (c.className.toLowerCase() === formData.className.toLowerCase() || 
       c.classNumber === formData.classNumber)
    );

    if (duplicate) {
      showNotification('A class with this name or number already exists', 'error');
      return;
    }

    const classData: SchoolClass = {
      id: editingClass?.id || Date.now().toString(),
      className: formData.className,
      classNumber: formData.classNumber,
      createdAt: editingClass?.createdAt || new Date().toISOString(),
    };

    if (editingClass) {
      setClasses(prev => prev.map(c => c.id === editingClass.id ? classData : c));
      showNotification('Class updated successfully!', 'success');
    } else {
      setClasses(prev => [...prev, classData]);
      showNotification('Class added successfully!', 'success');
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      className: '',
      classNumber: '',
    });
    setEditingClass(null);
    setShowAddForm(false);
  };

  const handleEdit = (cls: SchoolClass) => {
    setFormData({
      className: cls.className,
      classNumber: cls.classNumber,
    });
    setEditingClass(cls);
    setShowAddForm(true);
  };

  const handleDelete = (classId: string) => {
    if (confirm('Are you sure you want to delete this class?')) {
      setClasses(prev => prev.filter(c => c.id !== classId));
      showNotification('Class deleted successfully', 'success');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Class Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage classes and their subjects</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Class
        </button>
      </div>

      {/* Stats Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Class List ({classes.length})</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{classes.length}</p>
            </div>
            <School className="w-8 h-8 text-indigo-500" />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8 px-6">
            <button 
              onClick={() => setActiveTab('list')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'list' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Manage Classes
            </button>
            <button 
              onClick={() => setActiveTab('subjects')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'subjects' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Manage Subjects
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'list' ? (
            <div className="space-y-6">
              {/* Add/Edit Class Form */}
              {showAddForm && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                    {editingClass ? 'Edit Class' : 'Add New Class'}
                  </h2>
                  
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Class Name *
                        </label>
                        <input
                          type="text"
                          value={formData.className}
                          onChange={(e) => setFormData(prev => ({ ...prev, className: e.target.value }))}
                          placeholder="e.g., Form One, Grade A"
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Class Number *
                        </label>
                        <select
                          value={formData.classNumber}
                          onChange={(e) => setFormData(prev => ({ ...prev, classNumber: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        >
                          <option value="">-- Select Class Number --</option>
                          {Array.from({ length: 12 }, (_, i) => (
                            <option key={i + 1} value={i + 1}>{i + 1}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        {editingClass ? 'Update Class' : 'Add Class'}
                      </button>
                      <button
                        type="button"
                        onClick={resetForm}
                        className="bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Search */}
              <div className="flex items-center gap-2">
                <Search className="w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search classes by name or number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>

              {/* Classes Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Class Name</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Class Number</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Subjects</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredClasses.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center py-8 text-gray-500 dark:text-gray-400">
                          No classes found. Add classes to see them here.
                        </td>
                      </tr>
                    ) : (
                      filteredClasses.map((cls) => (
                        <tr key={cls.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="py-3 px-4 text-gray-900 dark:text-white">{cls.className}</td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{cls.classNumber}</td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                            {classSubjects[cls.className]?.length || 0} configured
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEdit(cls)}
                                className="p-1 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900 rounded"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(cls.id)}
                                className="p-1 text-red-600 hover:bg-red-100 dark:hover:bg-red-900 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Quick Class Access */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Class Access</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {Array.from({ length: 12 }, (_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => onClassSpecificView(i + 1)}
                      className="flex items-center justify-center gap-2 p-3 bg-white dark:bg-gray-600 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900 transition-colors border border-gray-200 dark:border-gray-500"
                    >
                      <School className="w-4 h-4" />
                      <span className="text-sm font-medium">Class {i + 1}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Manage Class Subjects</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">Select Class*</p>
              <select className="w-64 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white">
                <option value="">-- Select Class --</option>
                {classes.map(cls => (
                  <option key={cls.id} value={cls.className}>
                    {cls.className} ({cls.classNumber})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
