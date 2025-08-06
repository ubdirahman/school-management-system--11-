'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import Dashboard from '@/components/Dashboard';
import StudentManagement from '@/components/students/StudentManagement';
import StudentHistory from '@/components/students/StudentHistory';
import TeacherManagement from '@/components/teachers/TeacherManagement';
import ExaminationManagement from '@/components/examination/ExaminationManagement';
import AttendanceManagement from '@/components/attendance/AttendanceManagement';
import ClassManagement from '@/components/classes/ClassManagement';
import ClassSpecificView from '@/components/classes/ClassSpecificView';
import FinanceManagement from '@/components/finance/FinanceManagement';
import Reports from '@/components/reports/Reports';
import ParentPortal from '@/components/parent/ParentPortal';
import Settings from '@/components/settings/Settings';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { NotificationProvider } from '@/components/providers/NotificationProvider';

export type ActiveSection = 
  | 'dashboard'
  | 'students'
  | 'student-history'
  | 'teachers'
  | 'examination'
  | 'attendance'
  | 'classes'
  | 'class-specific'
  | 'finance'
  | 'reports'
  | 'parent-portal'
  | 'settings';

export default function Home() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('dashboard');
  const [selectedClassNumber, setSelectedClassNumber] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleClassSpecificView = (classNumber: number) => {
    setSelectedClassNumber(classNumber);
    setActiveSection('class-specific');
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <Dashboard />;
      case 'students':
        return <StudentManagement />;
      case 'student-history':
        return <StudentHistory />;
      case 'teachers':
        return <TeacherManagement />;
      case 'examination':
        return <ExaminationManagement />;
      case 'attendance':
        return <AttendanceManagement />;
      case 'classes':
        return <ClassManagement onClassSpecificView={handleClassSpecificView} />;
      case 'class-specific':
        return <ClassSpecificView classNumber={selectedClassNumber} />;
      case 'finance':
        return <FinanceManagement />;
      case 'reports':
        return <Reports />;
      case 'parent-portal':
        return <ParentPortal />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <ThemeProvider>
      <NotificationProvider>
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
          <Sidebar
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            onClassSpecificView={handleClassSpecificView}
            isOpen={sidebarOpen}
            setIsOpen={setSidebarOpen}
          />
          
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header 
              onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            />
            
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 dark:bg-gray-900 p-6">
              {renderActiveSection()}
            </main>
          </div>
        </div>
      </NotificationProvider>
    </ThemeProvider>
  );
}
