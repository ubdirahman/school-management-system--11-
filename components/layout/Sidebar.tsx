'use client';

import { useState, useEffect } from 'react';
import { Home, Users, History, UserCheck, BookOpen, ClipboardCheck, School, DollarSign, FileText, Shield, SettingsIcon, ChevronDown, Menu, X } from 'lucide-react';
import { AcademicCapIcon, XMarkIcon } from '@heroicons/react/24/solid';
import { ActiveSection } from '@/app/page';

interface SidebarProps {
  activeSection: ActiveSection;
  setActiveSection: (section: ActiveSection) => void;
  onClassSpecificView: (classNumber: number) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export default function Sidebar({ 
  activeSection, 
  setActiveSection, 
  onClassSpecificView,
  isOpen,
  setIsOpen 
}: SidebarProps) {
  const [studentsMenuOpen, setStudentsMenuOpen] = useState(false);
  const [examinationMenuOpen, setExaminationMenuOpen] = useState(false);
  const [attendanceMenuOpen, setAttendanceMenuOpen] = useState(false);
  const [classesMenuOpen, setClassesMenuOpen] = useState(false);
  const [customization, setCustomization] = useState(() => {
    if (typeof window !== 'undefined') {
      return JSON.parse(localStorage.getItem('systemCustomization') || '{}');
    }
    return {};
  });

  useEffect(() => {
    const handleStorageChange = () => {
      setCustomization(JSON.parse(localStorage.getItem('systemCustomization') || '{}'));
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { 
      id: 'students', 
      label: 'Students', 
      icon: Users,
      hasSubmenu: true,
      submenu: [
        { id: 'students', label: 'Manage Students' },
        { id: 'student-history', label: 'Student History' }
      ]
    },
    { id: 'teachers', label: 'Teachers', icon: UserCheck },
    { 
      id: 'examination', 
      label: 'Examination', 
      icon: BookOpen,
      hasSubmenu: true,
      submenu: [
        { id: 'examination', label: 'Timetable' },
        { id: 'examination', label: 'Enter Results' }
      ]
    },
    { 
      id: 'attendance', 
      label: 'Attendance', 
      icon: ClipboardCheck,
      hasSubmenu: true,
      submenu: [
        { id: 'attendance', label: 'Students Attendance' },
        { id: 'attendance', label: 'Teachers Attendance' }
      ]
    },
    { 
      id: 'classes', 
      label: 'Classes', 
      icon: School,
      hasSubmenu: true,
      submenu: [
        { id: 'classes', label: 'Manage Classes' },
        ...Array.from({ length: 12 }, (_, i) => ({
          id: 'class-specific',
          label: `Class ${i + 1}`,
          classNumber: i + 1
        }))
      ]
    },
    { id: 'finance', label: 'Finance', icon: DollarSign },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'parent-portal', label: 'Parent Portal', icon: Shield },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const handleMenuClick = (itemId: string, classNumber?: number) => {
    if (itemId === 'class-specific' && classNumber) {
      onClassSpecificView(classNumber);
    } else {
      setActiveSection(itemId as ActiveSection);
    }
    
    // Close sidebar on mobile after selection
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  const toggleSubmenu = (menuId: string) => {
    switch (menuId) {
      case 'students':
        setStudentsMenuOpen(!studentsMenuOpen);
        break;
      case 'examination':
        setExaminationMenuOpen(!examinationMenuOpen);
        break;
      case 'attendance':
        setAttendanceMenuOpen(!attendanceMenuOpen);
        break;
      case 'classes':
        setClassesMenuOpen(!classesMenuOpen);
        break;
    }
  };

  const isSubmenuOpen = (menuId: string) => {
    switch (menuId) {
      case 'students': return studentsMenuOpen;
      case 'examination': return examinationMenuOpen;
      case 'attendance': return attendanceMenuOpen;
      case 'classes': return classesMenuOpen;
      default: return false;
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed md:relative inset-y-0 left-0 z-50 w-64 text-white transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}
      style={{ backgroundColor: customization.sidebarColor || '#dc2626' }}>
        <div className="flex items-center justify-between h-16 px-6"
             style={{ backgroundColor: `${customization.sidebarColor || '#dc2626'}dd` }}>
          <div className="flex items-center space-x-3">
            <AcademicCapIcon className="h-8 w-8 text-white" />
            <h1 className="text-xl font-bold text-white">
              {customization.systemTitle || 'SMS Management'}
            </h1>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="lg:hidden text-white hover:text-gray-200"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => item.hasSubmenu ? toggleSubmenu(item.id) : handleMenuClick(item.id)}
                  className={`
                    w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors
                    ${activeSection === item.id ? 'bg-red-500 font-semibold' : 'hover:bg-red-500/50'}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </div>
                  {item.hasSubmenu && (
                    <ChevronDown className={`w-4 h-4 transition-transform ${isSubmenuOpen(item.id) ? 'rotate-180' : ''}`} />
                  )}
                </button>
                
                {item.hasSubmenu && isSubmenuOpen(item.id) && (
                  <ul className="ml-8 mt-2 space-y-1">
                    {item.submenu?.map((subItem) => (
                      <li key={`${subItem.id}-${subItem.label}`}>
                        <button
                          onClick={() => handleMenuClick(subItem.id, subItem.classNumber)}
                          className="w-full text-left px-3 py-1 rounded text-sm hover:bg-red-500/30 transition-colors"
                        >
                          {subItem.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
