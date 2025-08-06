'use client';

import { useEffect, useState } from 'react';
import { Users, UserCheck, School, DollarSign, FileText, TrendingUp, TrendingDown, Calendar } from 'lucide-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Student, Teacher, SchoolClass, FinanceTransaction, AttendanceRecord } from '@/types';

interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  todaysAttendance: number;
  pendingFees: number;
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  monthlyUnpaidStudents: number;
  monthlyPaidStudents: number;
}

export default function Dashboard() {
  const [students] = useLocalStorage<Student[]>('students', []);
  const [teachers] = useLocalStorage<Teacher[]>('teachers', []);
  const [classes] = useLocalStorage<SchoolClass[]>('schoolClasses', []);
  const [transactions] = useLocalStorage<FinanceTransaction[]>('financeTransactions', []);
  const [attendanceRecords] = useLocalStorage<AttendanceRecord[]>('studentAttendance', []);
  
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    totalTeachers: 0,
    totalClasses: 0,
    todaysAttendance: 0,
    pendingFees: 0,
    totalIncome: 0,
    totalExpenses: 0,
    netBalance: 0,
    monthlyUnpaidStudents: 0,
    monthlyPaidStudents: 0,
  });

  useEffect(() => {
    calculateStats();
  }, [students, teachers, classes, transactions, attendanceRecords]);

  const calculateStats = () => {
    // Basic counts
    const totalStudents = students.length;
    const totalTeachers = teachers.length;
    const totalClasses = classes.length;

    // Today's attendance
    const today = new Date().toISOString().slice(0, 10);
    const todayAttendance = attendanceRecords.find(record => record.date === today);
    let attendancePercentage = 0;
    
    if (todayAttendance) {
      const presentCount = Object.values(todayAttendance.attendance).filter(Boolean).length;
      const totalCount = Object.keys(todayAttendance.attendance).length;
      attendancePercentage = totalCount > 0 ? (presentCount / totalCount) * 100 : 0;
    }

    // Financial calculations
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const netBalance = totalIncome - totalExpenses;

    // Pending fees calculation
    const totalExpectedFees = students.reduce((sum, student) => sum + (student.fees || 0), 0);
    const totalFeesPaid = transactions
      .filter(t => t.type === 'income' && t.description.toLowerCase().includes('fee'))
      .reduce((sum, t) => sum + t.amount, 0);
    
    const pendingFees = totalExpectedFees - totalFeesPaid;

    // Monthly fee status (current month)
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const monthlyFeeTransactions = transactions.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate.getMonth() === currentMonth && 
             transactionDate.getFullYear() === currentYear &&
             t.type === 'income' && 
             t.description.toLowerCase().includes('fee');
    });

    const studentsWithPayments = new Set(monthlyFeeTransactions.map(t => t.studentId).filter(Boolean));
    const monthlyPaidStudents = studentsWithPayments.size;
    const monthlyUnpaidStudents = totalStudents - monthlyPaidStudents;

    setStats({
      totalStudents,
      totalTeachers,
      totalClasses,
      todaysAttendance: Math.round(attendancePercentage),
      pendingFees,
      totalIncome,
      totalExpenses,
      netBalance,
      monthlyUnpaidStudents,
      monthlyPaidStudents,
    });
  };

  const StatCard = ({ 
    title, 
    value, 
    icon: Icon, 
    color = 'blue',
    subtitle,
    trend 
  }: {
    title: string;
    value: string | number;
    icon: any;
    color?: string;
    subtitle?: string;
    trend?: 'up' | 'down' | 'neutral';
  }) => {
    const colorClasses = {
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      red: 'bg-red-500',
      yellow: 'bg-yellow-500',
      purple: 'bg-purple-500',
      indigo: 'bg-indigo-500',
    };

    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
            {subtitle && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>
            )}
          </div>
          <div className={`p-3 rounded-full ${colorClasses[color as keyof typeof colorClasses]} bg-opacity-10`}>
            <Icon className={`w-6 h-6 ${colorClasses[color as keyof typeof colorClasses].replace('bg-', 'text-')}`} />
          </div>
        </div>
        {trend && (
          <div className="mt-4 flex items-center">
            {trend === 'up' && <TrendingUp className="w-4 h-4 text-green-500 mr-1" />}
            {trend === 'down' && <TrendingDown className="w-4 h-4 text-red-500 mr-1" />}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          subtitle="Active enrolled"
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Today's Attendance"
          value={`${stats.todaysAttendance}%`}
          subtitle="Present today"
          icon={UserCheck}
          color="green"
        />
        <StatCard
          title="Pending Fees"
          value={`$${stats.pendingFees.toFixed(2)}`}
          subtitle="Outstanding amount"
          icon={DollarSign}
          color="red"
        />
        <StatCard
          title="Net Balance"
          value={`$${stats.netBalance.toFixed(2)}`}
          subtitle={stats.netBalance >= 0 ? "Surplus" : "Deficit"}
          icon={TrendingUp}
          color={stats.netBalance >= 0 ? "green" : "red"}
        />
      </div>

      {/* Secondary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Teachers"
          value={stats.totalTeachers}
          subtitle="Faculty members"
          icon={UserCheck}
          color="purple"
        />
        <StatCard
          title="Total Classes"
          value={stats.totalClasses}
          subtitle="Academic levels"
          icon={School}
          color="indigo"
        />
        <StatCard
          title="Exam Results"
          value="0"
          subtitle="Published results"
          icon={FileText}
          color="yellow"
        />
        <StatCard
          title="Monthly Fee Status"
          value={stats.monthlyUnpaidStudents}
          subtitle="students have unpaid fees for this month"
          icon={Calendar}
          color="red"
        />
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Income"
          value={`$${stats.totalIncome.toFixed(2)}`}
          icon={TrendingUp}
          color="green"
        />
        <StatCard
          title="Total Expenses"
          value={`$${stats.totalExpenses.toFixed(2)}`}
          icon={TrendingDown}
          color="red"
        />
        <StatCard
          title="Net Balance"
          value={`$${stats.netBalance.toFixed(2)}`}
          icon={DollarSign}
          color={stats.netBalance >= 0 ? "green" : "red"}
        />
      </div>

      {/* Monthly Fee Status Detail */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Student Overview ({stats.totalStudents})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <div>
              <p className="text-sm font-medium text-red-600 dark:text-red-400">Students Unpaid</p>
              <p className="text-2xl font-bold text-red-700 dark:text-red-300">{stats.monthlyUnpaidStudents}</p>
              <p className="text-sm text-red-500">
                {stats.totalStudents > 0 ? ((stats.monthlyUnpaidStudents / stats.totalStudents) * 100).toFixed(1) : 0}% of students
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center">
              <Users className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div>
              <p className="text-sm font-medium text-green-600 dark:text-green-400">Students Paid</p>
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">{stats.monthlyPaidStudents}</p>
              <p className="text-sm text-green-500">
                {stats.totalStudents > 0 ? ((stats.monthlyPaidStudents / stats.totalStudents) * 100).toFixed(1) : 0}% of students
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
              <Users className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
