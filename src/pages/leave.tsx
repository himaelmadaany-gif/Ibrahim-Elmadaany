import React, { useState, useRef, useMemo } from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Calendar, Plus, CheckCircle2, XCircle, Clock, Filter, X, RefreshCw, Trash2, AlertTriangle, Upload, Download, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import * as XLSX from 'xlsx';

import { useAppContext } from '@/context/AppContext';

export function Leave() {
  const { employees, leaveBalances, updateLeaveBalance, leaveRequests, addLeaveRequest, updateLeaveRequest, deleteLeaveRequest, hasPermission, currentUser } = useAppContext();
  const canAddLeave = hasPermission('leave', 'add');
  const canEditLeave = hasPermission('leave', 'edit');
  const canDeleteLeave = hasPermission('leave', 'delete');
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  
  // Find the employee record for the current user
  const currentEmployee = React.useMemo(() => {
    if (!currentUser) return null;
    return employees.find(e => e.email === currentUser.email);
  }, [currentUser, employees]);

  const [newRequest, setNewRequest] = React.useState({
    employeeId: currentEmployee ? currentEmployee.id : '', type: 'إجازة سنوية', startDate: '', endDate: ''
  });

  // Reset employeeId when modal opens if user is an employee
  React.useEffect(() => {
    if (isAddModalOpen && currentEmployee && currentUser?.role === 'Employee') {
      setNewRequest(prev => ({ ...prev, employeeId: currentEmployee.id }));
    }
  }, [isAddModalOpen, currentEmployee, currentUser]);

  const handleAddRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRequest.employeeId) {
      alert('الرجاء اختيار الموظف');
      return;
    }
    const start = new Date(newRequest.startDate);
    const end = new Date(newRequest.endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)) + 1;
    
    addLeaveRequest({ ...newRequest, days, status: 'قيد الانتظار' });
    setIsAddModalOpen(false);
    setNewRequest({ employeeId: '', type: 'إجازة سنوية', startDate: '', endDate: '' });
  };

  const updateStatus = (id: string, newStatus: any) => {
    const req = leaveRequests.find(r => r.id === id);
    if (req) {
      // If transitioning to approved, deduct balance
      if (newStatus === 'معتمدة' && req.status !== 'معتمدة') {
        deductBalance(req.employeeId, req.type, req.days);
      }
      // If transitioning FROM approved to something else, restore balance
      if (req.status === 'معتمدة' && newStatus !== 'معتمدة') {
        restoreBalance(req.employeeId, req.type, req.days);
      }
      updateLeaveRequest(id, { status: newStatus });
    }
  };

  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);
  const [requestToDelete, setRequestToDelete] = React.useState<string | null>(null);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    status: 'الكل',
    type: 'الكل'
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDeleteRequest = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setRequestToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (requestToDelete) {
      const req = leaveRequests.find(r => r.id === requestToDelete);
      if (req && req.status === 'معتمدة') {
        restoreBalance(req.employeeId, req.type, req.days);
      }
      deleteLeaveRequest(requestToDelete);
      setIsDeleteModalOpen(false);
      setRequestToDelete(null);
    }
  };

  const deductBalance = (employeeId: string, type: string, days: number) => {
    const currentBalance = leaveBalances.find(b => b.employeeId === employeeId);
    if (!currentBalance) return;

    if (type === 'إجازة سنوية') {
      updateLeaveBalance(employeeId, { annual: Math.max(0, currentBalance.annual - days) });
    } else if (type === 'إجازة مرضية') {
      updateLeaveBalance(employeeId, { sick: Math.max(0, currentBalance.sick - days) });
    } else if (type === 'إجازة بدون راتب') {
      updateLeaveBalance(employeeId, { unpaid: currentBalance.unpaid + days });
    }
  };

  const restoreBalance = (employeeId: string, type: string, days: number) => {
    const currentBalance = leaveBalances.find(b => b.employeeId === employeeId);
    if (!currentBalance) return;

    if (type === 'إجازة سنوية') {
      updateLeaveBalance(employeeId, { annual: currentBalance.annual + days });
    } else if (type === 'إجازة مرضية') {
      updateLeaveBalance(employeeId, { sick: currentBalance.sick + days });
    } else if (type === 'إجازة بدون راتب') {
      updateLeaveBalance(employeeId, { unpaid: Math.max(0, currentBalance.unpaid - days) });
    }
  };

  const handleMonthlyAccrual = () => {
    leaveBalances.forEach(bal => {
      updateLeaveBalance(bal.employeeId, {
        annual: +(bal.annual + 2.5).toFixed(1), // Accrue 2.5 days per month (30 days/year)
        sick: +(bal.sick + 1.25).toFixed(1)     // Accrue 1.25 days per month (15 days/year)
      });
    });
    alert('تم تحديث الأرصدة بنجاح');
  };

  const filteredRequests = useMemo(() => {
    return leaveRequests.filter(req => {
      // If user is an employee, only show their own requests
      if (currentUser?.role === 'Employee' && currentEmployee && req.employeeId !== currentEmployee.id) {
        return false;
      }
      const emp = employees.find(e => e.id === req.employeeId);
      const matchesSearch = emp && (emp.name.includes(searchTerm) || emp.id.includes(searchTerm));
      const matchesStatus = filters.status === 'الكل' || req.status === filters.status;
      const matchesType = filters.type === 'الكل' || req.type === filters.type;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [leaveRequests, employees, searchTerm, filters, currentUser, currentEmployee]);

  const handleExport = () => {
    const exportData = filteredRequests.map(req => {
      const emp = employees.find(e => e.id === req.employeeId);
      return {
        'معرف الموظف': req.employeeId,
        'اسم الموظف': emp ? emp.name : 'غير معروف',
        'نوع الإجازة': req.type,
        'تاريخ البدء': req.startDate,
        'تاريخ الانتهاء': req.endDate,
        'عدد الأيام': req.days,
        'الحالة': req.status
      };
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "طلبات الإجازات");
    XLSX.writeFile(wb, `leave_requests_export_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        let importedCount = 0;
        data.forEach((row: any) => {
          const empId = row['معرف الموظف'];
          const type = row['نوع الإجازة'];
          const startDate = row['تاريخ البدء'];
          const endDate = row['تاريخ الانتهاء'];
          const status = row['الحالة'] || 'قيد الانتظار';
          
          if (empId && type && startDate && endDate) {
            const emp = employees.find(e => e.id === empId);
            if (emp) {
              const start = new Date(startDate);
              const end = new Date(endDate);
              const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)) + 1;
              
              addLeaveRequest({
                employeeId: empId,
                type: type,
                startDate: startDate,
                endDate: endDate,
                days: days,
                status: status
              } as any);
              importedCount++;
            }
          }
        });

        if (fileInputRef.current) fileInputRef.current.value = '';
        alert(`تم استيراد ${importedCount} طلب إجازة بنجاح.`);
      } catch (error) {
        console.error("Error importing file:", error);
        alert("حدث خطأ أثناء استيراد الملف. يرجى التأكد من صيغة الملف.");
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">إدارة الإجازات</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">متابعة طلبات الإجازة، الأرصدة، وأنواع الإجازات.</p>
        </div>
        <div className="flex items-center gap-2">
          <input 
            type="file" 
            accept=".xlsx, .xls" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleImport}
          />
          {canAddLeave && (
            <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="dark:border-zinc-700 dark:text-zinc-300">
              <Upload className="h-4 w-4 ml-2" />
              استيراد
            </Button>
          )}
          <Button variant="outline" onClick={handleExport} className="dark:border-zinc-700 dark:text-zinc-300">
            <Download className="h-4 w-4 ml-2" />
            تصدير
          </Button>
          {canEditLeave && (
            <Button variant="outline" onClick={handleMonthlyAccrual} className="group dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">
              <RefreshCw className="h-4 w-4 ml-2 transition-transform duration-300 group-hover:rotate-180" />
              تحديث الأرصدة شهرياً
            </Button>
          )}
          {canAddLeave && (
            <Button onClick={() => setIsAddModalOpen(true)} className="bg-violet-600 hover:bg-violet-700 text-white group rounded-xl shadow-lg shadow-violet-500/20">
              <Plus className="h-4 w-4 ml-2 transition-transform duration-300 group-hover:rotate-90 group-hover:scale-125" />
              طلب إجازة جديد
            </Button>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden mb-6">
        <div className="p-4 flex flex-col sm:flex-row gap-4 justify-between items-center bg-zinc-50/50 dark:bg-zinc-900/50">
          <div className="relative w-full sm:w-72">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input 
              placeholder="بحث عن موظف..." 
              className="pr-9 bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" onClick={() => setIsFilterModalOpen(true)} className="w-full sm:w-auto dark:border-zinc-700 dark:text-zinc-300">
            <Filter className="h-4 w-4 ml-2" />
            تصفية
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leave Balances */}
        <Card className="col-span-1 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="border-b border-zinc-50 dark:border-zinc-800">
            <CardTitle className="dark:text-white font-bold">أرصدة الإجازات</CardTitle>
            <CardDescription className="dark:text-zinc-400 font-medium">الأرصدة المتبقية للموظفين</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {leaveBalances.map((balance, idx) => {
                const emp = employees.find(e => e.id === balance.employeeId);
                return (
                  <div key={idx} className="flex flex-col gap-3 p-4 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 transition-all duration-300 hover:shadow-md hover:border-violet-200 dark:hover:border-violet-900/30">
                    <div className="font-bold text-zinc-900 dark:text-white">{emp?.name || 'غير معروف'}</div>
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-zinc-500 dark:text-zinc-400">سنوية: <span className="text-emerald-600 dark:text-emerald-400">{balance.annual}</span></span>
                      <span className="text-zinc-500 dark:text-zinc-400">مرضية: <span className="text-amber-600 dark:text-amber-400">{balance.sick}</span></span>
                      <span className="text-zinc-500 dark:text-zinc-400">بدون راتب: <span className="text-zinc-600 dark:text-zinc-400">{balance.unpaid}</span></span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Leave Requests */}
        <Card className="col-span-1 lg:col-span-2 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="border-b border-zinc-50 dark:border-zinc-800">
            <CardTitle className="dark:text-white font-bold">طلبات الإجازة</CardTitle>
            <CardDescription className="dark:text-zinc-400 font-medium">الطلبات الحديثة وحالتها</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 border-zinc-200 dark:border-zinc-800">
                  <TableHead className="text-right dark:text-zinc-400">الموظف</TableHead>
                  <TableHead className="text-right dark:text-zinc-400">النوع</TableHead>
                  <TableHead className="text-right dark:text-zinc-400">التاريخ</TableHead>
                  <TableHead className="text-right dark:text-zinc-400">المدة</TableHead>
                  <TableHead className="text-right dark:text-zinc-400">الحالة</TableHead>
                  <TableHead className="text-right dark:text-zinc-400">الإجراء</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests.map((req) => {
                  const emp = employees.find(e => e.id === req.employeeId);
                  return (
                    <TableRow key={req.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors border-zinc-200 dark:border-zinc-800">
                      <TableCell className="font-bold text-zinc-900 dark:text-white">{emp?.name || 'غير معروف'}</TableCell>
                      <TableCell className="text-zinc-600 dark:text-zinc-400 font-medium">{req.type}</TableCell>
                      <TableCell className="text-sm text-zinc-500 dark:text-zinc-400 font-mono">
                        {req.startDate} <br/>إلى {req.endDate}
                      </TableCell>
                      <TableCell className="text-zinc-600 dark:text-zinc-400 font-bold">{req.days} أيام</TableCell>
                      <TableCell>
                        <Badge variant={
                          req.status === 'معتمدة' ? 'success' : 
                          req.status === 'مرفوضة' ? 'destructive' : 
                          req.status === 'مكتملة' ? 'secondary' : 'warning'
                        } className={cn(
                          "rounded-full px-3 py-1 font-bold border-none",
                          req.status === 'معتمدة' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400' : 
                          req.status === 'مرفوضة' ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-400' :
                          req.status === 'قيد الانتظار' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400' :
                          'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-400'
                        )}>
                          {req.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {(canEditLeave || canDeleteLeave) && (
                          <div className="flex items-center gap-1">
                            {canEditLeave && req.status === 'قيد الانتظار' && (
                              <>
                                <Button variant="ghost" size="icon" className="text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:text-emerald-700 dark:hover:text-emerald-300 rounded-xl" onClick={(e) => { e.stopPropagation(); updateStatus(req.id, 'معتمدة'); }}>
                                  <CheckCircle2 className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/30 hover:text-rose-700 dark:hover:text-rose-300 rounded-xl" onClick={(e) => { e.stopPropagation(); updateStatus(req.id, 'مرفوضة'); }}>
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                            {canDeleteLeave && (
                              <Button variant="ghost" size="icon" className="text-zinc-400 dark:text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl" onClick={(e) => handleDeleteRequest(req.id, e)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filteredRequests.length === 0 && (
                  <TableRow className="border-zinc-200 dark:border-zinc-800">
                    <TableCell colSpan={6} className="text-center text-zinc-500 dark:text-zinc-400 py-12">لا توجد طلبات إجازة</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Filter Modal */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl w-full max-w-md border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Filter className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                تصفية الإجازات
              </h3>
              <button onClick={() => setIsFilterModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">الحالة</label>
                <select 
                  value={filters.status}
                  onChange={(e) => setFilters({...filters, status: e.target.value})}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-violet-500 outline-none"
                >
                  <option value="الكل">الكل</option>
                  <option value="قيد الانتظار">قيد الانتظار</option>
                  <option value="معتمدة">معتمدة</option>
                  <option value="مرفوضة">مرفوضة</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">نوع الإجازة</label>
                <select 
                  value={filters.type}
                  onChange={(e) => setFilters({...filters, type: e.target.value})}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-violet-500 outline-none"
                >
                  <option value="الكل">الكل</option>
                  <option value="إجازة سنوية">إجازة سنوية</option>
                  <option value="إجازة مرضية">إجازة مرضية</option>
                  <option value="إجازة بدون راتب">إجازة بدون راتب</option>
                </select>
              </div>
              <div className="pt-4 flex gap-3">
                <Button onClick={() => setIsFilterModalOpen(false)} className="flex-1 bg-violet-600 hover:bg-violet-700 text-white rounded-xl">تطبيق الفلاتر</Button>
                <Button onClick={() => {
                  setFilters({ status: 'الكل', type: 'الكل' });
                  setIsFilterModalOpen(false);
                }} variant="outline" className="flex-1 rounded-xl">إعادة ضبط</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comprehensive Leave Tracking Section */}
      <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="border-b border-zinc-50 dark:border-zinc-800">
          <CardTitle className="dark:text-white flex items-center gap-2 font-bold">
            <Calendar className="h-5 w-5 text-violet-500" />
            تقرير إجازات الموظفين الشامل
          </CardTitle>
          <CardDescription className="dark:text-zinc-400 font-medium">
            متابعة أرصدة الإجازات (سنوية، مرضية، بدون راتب) وحالة آخر الطلبات لكل موظف.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-zinc-50 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-800">
                  <TableHead className="text-right dark:text-zinc-400">الموظف</TableHead>
                  <TableHead className="text-right dark:text-zinc-400">رصيد سنوي</TableHead>
                  <TableHead className="text-right dark:text-zinc-400">رصيد مرضي</TableHead>
                  <TableHead className="text-right dark:text-zinc-400">إجازة بدون راتب</TableHead>
                  <TableHead className="text-right dark:text-zinc-400">آخر طلب</TableHead>
                  <TableHead className="text-right dark:text-zinc-400">حالة الطلب</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.filter(emp => currentUser?.role !== 'Employee' || emp.id === currentEmployee?.id).map(emp => {
                  const balance = leaveBalances.find(b => b.employeeId === emp.id) || { annual: 0, sick: 0, unpaid: 0 };
                  const lastRequest = [...leaveRequests]
                    .filter(r => r.employeeId === emp.id)
                    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())[0];
                  
                  return (
                    <TableRow key={emp.id} className="border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                      <TableCell className="font-bold text-zinc-900 dark:text-white">{emp.name}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400">
                          {balance.annual} يوم
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400">
                          {balance.sick} يوم
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-400">
                          {balance.unpaid} يوم
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-zinc-600 dark:text-zinc-400 font-medium">
                        {lastRequest ? lastRequest.type : <span className="text-zinc-400">لا يوجد</span>}
                      </TableCell>
                      <TableCell>
                        {lastRequest ? (
                          <Badge variant={
                            lastRequest.status === 'معتمدة' ? 'success' : 
                            lastRequest.status === 'مرفوضة' ? 'destructive' : 
                            lastRequest.status === 'مكتملة' ? 'secondary' : 'warning'
                          } className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-bold border-none",
                            lastRequest.status === 'معتمدة' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400' : 
                            lastRequest.status === 'مرفوضة' ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-400' :
                            lastRequest.status === 'قيد الانتظار' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400' :
                            'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-400'
                          )}>
                            {lastRequest.status}
                          </Badge>
                        ) : (
                          <span className="text-xs text-zinc-400">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add Leave Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">طلب إجازة جديد</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsAddModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6">
              <form id="add-leave-form" onSubmit={handleAddRequest} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الموظف</label>
                  <select 
                    required 
                    disabled={currentUser?.role === 'Employee'}
                    className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white disabled:opacity-50" 
                    value={newRequest.employeeId} 
                    onChange={e => setNewRequest({...newRequest, employeeId: e.target.value})}
                  >
                    <option value="" className="dark:bg-zinc-800">اختر الموظف...</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id} className="dark:bg-zinc-800">{emp.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">نوع الإجازة</label>
                  <select required className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" value={newRequest.type} onChange={e => setNewRequest({...newRequest, type: e.target.value})}>
                    <option value="إجازة سنوية" className="dark:bg-zinc-800">إجازة سنوية</option>
                    <option value="إجازة مرضية" className="dark:bg-zinc-800">إجازة مرضية</option>
                    <option value="إجازة بدون راتب" className="dark:bg-zinc-800">إجازة بدون راتب</option>
                    <option value="إجازة طارئة" className="dark:bg-zinc-800">إجازة طارئة</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">من تاريخ</label>
                    <Input required type="date" value={newRequest.startDate} onChange={e => setNewRequest({...newRequest, startDate: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">إلى تاريخ</label>
                    <Input required type="date" value={newRequest.endDate} onChange={e => setNewRequest({...newRequest, endDate: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                </div>
              </form>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)} className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">إلغاء</Button>
              <Button type="submit" form="add-leave-form" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20">تقديم الطلب</Button>
            </div>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-sm overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 border border-slate-200 dark:border-slate-800">
            <div className="p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30 mb-4">
                <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">تأكيد الحذف</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                هل أنت متأكد من رغبتك في حذف هذا الطلب؟ لا يمكن التراجع عن هذا الإجراء.
              </p>
            </div>
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex flex-row-reverse gap-2">
              <Button 
                variant="destructive" 
                onClick={confirmDelete}
                className="flex-1"
              >
                حذف الطلب
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setRequestToDelete(null);
                }}
                className="flex-1 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                إلغاء
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
