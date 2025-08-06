'use client';

import { useState, useEffect } from 'react';
import { DollarSign, CreditCard, TrendingUp, Calendar, Plus, Search, Filter } from 'lucide-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useNotification } from '@/components/providers/NotificationProvider';
import { Student, FeePayment, SchoolClass } from '@/types';

export default function FinanceManagement() {
  const [students] = useLocalStorage<Student[]>('students', []);
  const [classes] = useLocalStorage<SchoolClass[]>('schoolClasses', []);
  const [feePayments, setFeePayments] = useLocalStorage<FeePayment[]>('feePayments', []);
  const [activeTab, setActiveTab] = useState<'record' | 'status' | 'reports'>('record');
  const [selectedClass, setSelectedClass] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddPayment, setShowAddPayment] = useState(false);
  const { showNotification } = useNotification();

  // Get current date info
  const currentDate = new Date();
  const currentMonth = currentDate.toLocaleString('default', { month: 'long' });
  const currentYear = currentDate.getFullYear();
  const currentDay = currentDate.getDate();

  // Payment form state
  const [paymentForm, setPaymentForm] = useState({
    studentId: '',
    amount: '',
    paymentMethod: 'cash',
    receiptNumber: ''
  });

  // Auto-update payment statuses at month end
  useEffect(() => {
    if (currentDay >= 28) {
      const updatedPayments = feePayments.map(payment => {
        const paymentDate = new Date(payment.paymentDate);
        const paymentMonth = paymentDate.getMonth();
        const paymentYear = paymentDate.getFullYear();
        
        // If payment is from previous month and still unpaid, mark as unpaid
        if (paymentMonth < currentDate.getMonth() || paymentYear < currentYear) {
          if (payment.status === 'unpaid') {
            return { ...payment, status: 'unpaid' as const };
          }
        }
        return payment;
      });
      
      setFeePayments(updatedPayments);
    }
  }, [currentDay, currentDate, currentYear, feePayments, setFeePayments]);

  const filteredStudents = students.filter(student => {
    const matchesClass = !selectedClass || student.assignedClass === selectedClass;
    const matchesSearch = !searchTerm || 
      student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.studentId.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesClass && matchesSearch && student.status === 'active';
  });

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!paymentForm.studentId || !paymentForm.amount) {
      showNotification('Please fill in all required fields', 'error');
      return;
    }

    const student = students.find(s => s.id === paymentForm.studentId);
    if (!student) {
      showNotification('Student not found', 'error');
      return;
    }

    const newPayment: FeePayment = {
      id: Date.now().toString(),
      studentId: paymentForm.studentId,
      studentName: student.fullName,
      className: student.assignedClass,
      amount: parseFloat(paymentForm.amount),
      month: currentMonth,
      year: currentYear,
      paymentDate: currentDate.toISOString().split('T')[0],
      status: 'paid',
      paymentMethod: paymentForm.paymentMethod,
      receiptNumber: paymentForm.receiptNumber || `RCP-${Date.now()}`
    };

    setFeePayments(prev => [...prev, newPayment]);
    showNotification('Payment recorded successfully!', 'success');
    
    setPaymentForm({
      studentId: '',
      amount: '',
      paymentMethod: 'cash',
      receiptNumber: ''
    });
    setShowAddPayment(false);
  };

  const getPaymentStatus = (studentId: string) => {
    const payment = feePayments.find(
      p => p.studentId === studentId && 
          p.month === currentMonth && 
          p.year === currentYear
    );
    return payment?.status || 'unpaid';
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'unpaid':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  // Calculate statistics
  const totalStudents = filteredStudents.length;
  const paidStudents = filteredStudents.filter(s => getPaymentStatus(s.id) === 'paid').length;
  const unpaidStudents = totalStudents - paidStudents;
  const totalRevenue = feePayments
    .filter(p => p.month === currentMonth && p.year === currentYear && p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Finance Management</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage student fee payments for {currentMonth} {currentYear}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">${totalRevenue.toLocaleString()}</p>
              <p className="text-sm text-gray-500">This month</p>
            </div>
            <DollarSign className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Paid Students</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{paidStudents}</p>
              <p className="text-sm text-gray-500">{totalStudents > 0 ? ((paidStudents / totalStudents) * 100).toFixed(1) : 0}% of total</p>
            </div>
            <CreditCard className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Unpaid Students</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{unpaidStudents}</p>
              <p className="text-sm text-gray-500">{totalStudents > 0 ? ((unpaidStudents / totalStudents) * 100).toFixed(1) : 0}% of total</p>
            </div>
            <TrendingUp className="w-8 h-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Collection Rate</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {totalStudents > 0 ? ((paidStudents / totalStudents) * 100).toFixed(1) : 0}%
              </p>
              <p className="text-sm text-gray-500">Payment completion</p>
            </div>
            <Calendar className="w-8 h-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8 px-6">
            <button 
              onClick={() => setActiveTab('record')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'record' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Record Payment
            </button>
            <button 
              onClick={() => setActiveTab('status')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'status' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Payment Status
            </button>
            <button 
              onClick={() => setActiveTab('reports')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'reports' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Financial Reports
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'record' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Record Student Fee Payment</h3>
                <button
                  onClick={() => setShowAddPayment(true)}
                  className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Record Payment
                </button>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Select Class
                  </label>
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">-- All Classes --</option>
                    {classes.map(cls => (
                      <option key={cls.id} value={cls.className}>
                        {cls.className} ({cls.classNumber})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Search Students
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search by name or ID..."
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {showAddPayment && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Record New Payment</h4>
                  <form onSubmit={handleAddPayment} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Select Student *
                        </label>
                        <select
                          value={paymentForm.studentId}
                          onChange={(e) => setPaymentForm(prev => ({ ...prev, studentId: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          required
                        >
                          <option value="">-- Select Student --</option>
                          {filteredStudents.map(student => (
                            <option key={student.id} value={student.id}>
                              {student.fullName} ({student.studentId}) - {student.assignedClass}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Amount *
                        </label>
                        <input
                          type="number"
                          value={paymentForm.amount}
                          onChange={(e) => setPaymentForm(prev => ({ ...prev, amount: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          placeholder="0.00"
                          min="0"
                          step="0.01"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Payment Method
                        </label>
                        <select
                          value={paymentForm.paymentMethod}
                          onChange={(e) => setPaymentForm(prev => ({ ...prev, paymentMethod: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        >
                          <option value="cash">Cash</option>
                          <option value="bank_transfer">Bank Transfer</option>
                          <option value="check">Check</option>
                          <option value="online">Online Payment</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Receipt Number
                        </label>
                        <input
                          type="text"
                          value={paymentForm.receiptNumber}
                          onChange={(e) => setPaymentForm(prev => ({ ...prev, receiptNumber: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                          placeholder="Auto-generated if empty"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Record Payment
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddPayment(false)}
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
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Student ID</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Student Name</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Class</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-8 text-gray-500 dark:text-gray-400">
                          {selectedClass || searchTerm 
                            ? 'No students found matching your criteria.'
                            : 'No active students found. Please add students first.'
                          }
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((student) => {
                        const status = getPaymentStatus(student.id);
                        return (
                          <tr key={student.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="py-3 px-4 text-gray-900 dark:text-white">{student.studentId}</td>
                            <td className="py-3 px-4 text-gray-900 dark:text-white">{student.fullName}</td>
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{student.assignedClass}</td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(status)}`}>
                                {status === 'paid' ? 'Paid' : 'Unpaid'}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              {status === 'unpaid' && (
                                <button
                                  onClick={() => {
                                    setPaymentForm(prev => ({ ...prev, studentId: student.id }));
                                    setShowAddPayment(true);
                                  }}
                                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                >
                                  Record Payment
                                </button>
                              )}
                              {status === 'paid' && (
                                <span className="text-green-600 text-sm">✓ Paid</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'status' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Monthly Payment Status - {currentMonth} {currentYear}</h3>
              
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Filter by Class
                  </label>
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">-- All Classes --</option>
                    {classes.map(cls => (
                      <option key={cls.id} value={cls.className}>
                        {cls.className} ({cls.classNumber})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Search Students
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search by name or ID..."
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Student ID</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Student Name</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Class</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Payment Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Amount</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Payment Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-gray-500 dark:text-gray-400">
                          No students found matching your criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((student) => {
                        const status = getPaymentStatus(student.id);
                        const payment = feePayments.find(
                          p => p.studentId === student.id && 
                              p.month === currentMonth && 
                              p.year === currentYear
                        );
                        
                        return (
                          <tr key={student.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="py-3 px-4 text-gray-900 dark:text-white">{student.studentId}</td>
                            <td className="py-3 px-4 text-gray-900 dark:text-white">{student.fullName}</td>
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{student.assignedClass}</td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(status)}`}>
                                {status === 'paid' ? 'Paid' : 'Unpaid'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                              {payment ? `$${payment.amount.toLocaleString()}` : '-'}
                            </td>
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                              {payment ? payment.paymentDate : '-'}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Financial Reports</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Monthly Summary</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">Total Students:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{totalStudents}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">Paid Students:</span>
                      <span className="font-medium text-green-600">{paidStudents}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">Unpaid Students:</span>
                      <span className="font-medium text-red-600">{unpaidStudents}</span>
                    </div>
                    <div className="flex justify-between border-t pt-3">
                      <span className="text-gray-600 dark:text-gray-300">Total Revenue:</span>
                      <span className="font-bold text-gray-900 dark:text-white">${totalRevenue.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Payment Methods</h4>
                  <div className="space-y-3">
                    {['cash', 'bank_transfer', 'check', 'online'].map(method => {
                      const count = feePayments.filter(
                        p => p.paymentMethod === method && 
                            p.month === currentMonth && 
                            p.year === currentYear
                      ).length;
                      const amount = feePayments
                        .filter(p => p.paymentMethod === method && p.month === currentMonth && p.year === currentYear)
                        .reduce((sum, p) => sum + p.amount, 0);
                      
                      return (
                        <div key={method} className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-300 capitalize">
                            {method.replace('_', ' ')}:
                          </span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {count} (${amount.toLocaleString()})
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Payments</h4>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-600">
                        <th className="text-left py-2 px-3 text-sm font-medium text-gray-900 dark:text-white">Date</th>
                        <th className="text-left py-2 px-3 text-sm font-medium text-gray-900 dark:text-white">Student</th>
                        <th className="text-left py-2 px-3 text-sm font-medium text-gray-900 dark:text-white">Class</th>
                        <th className="text-left py-2 px-3 text-sm font-medium text-gray-900 dark:text-white">Amount</th>
                        <th className="text-left py-2 px-3 text-sm font-medium text-gray-900 dark:text-white">Method</th>
                      </tr>
                    </thead>
                    <tbody>
                      {feePayments
                        .filter(p => p.month === currentMonth && p.year === currentYear)
                        .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime())
                        .slice(0, 10)
                        .map((payment) => (
                          <tr key={payment.id} className="border-b border-gray-100 dark:border-gray-600">
                            <td className="py-2 px-3 text-sm text-gray-600 dark:text-gray-300">{payment.paymentDate}</td>
                            <td className="py-2 px-3 text-sm text-gray-900 dark:text-white">{payment.studentName}</td>
                            <td className="py-2 px-3 text-sm text-gray-600 dark:text-gray-300">{payment.className}</td>
                            <td className="py-2 px-3 text-sm text-gray-900 dark:text-white">${payment.amount.toLocaleString()}</td>
                            <td className="py-2 px-3 text-sm text-gray-600 dark:text-gray-300 capitalize">
                              {payment.paymentMethod.replace('_', ' ')}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                  {feePayments.filter(p => p.month === currentMonth && p.year === currentYear).length === 0 && (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      No payments recorded for this month yet.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
