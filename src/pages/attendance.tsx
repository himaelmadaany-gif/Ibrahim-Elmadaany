import React, { useState, useRef, useMemo } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Clock, Calendar, CheckCircle2, XCircle, AlertCircle, X, Edit, Trash2, AlertTriangle, Upload, Download, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppContext } from '@/context/AppContext';
import * as XLSX from 'xlsx';

export function Attendance() {
  const { employees, attendance, addAttendance, updateAttendance, deleteAttendance, hasPermission, currentUser } = useAppContext();
  const canAddAttendance = hasPermission('attendance', 'add');
  const canEditAttendance = hasPermission('attendance', 'edit');
  const canDeleteAttendance = hasPermission('attendance', 'delete');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  
  // Find the employee record for the current user
  const currentEmployee = React.useMemo(() => {
    if (!currentUser) return null;
    return employees.find(e => e.email === currentUser.email);
  }, [currentUser, employees]);

  const [newRecord, setNewRecord] = useState({
    employeeId: currentEmployee ? currentEmployee.id : '',
    date: selectedDate,
    status: 'حاضر',
    checkIn: '08:00',
    checkOut: '16:00'
  });

  // Reset employeeId when modal opens if user is an employee
  React.useEffect(() => {
    if (isAddModalOpen && currentEmployee && currentUser?.role === 'Employee') {
      setNewRecord(prev => ({ ...prev, employeeId: currentEmployee.id }));
    }
  }, [isAddModalOpen, currentEmployee, currentUser]);

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRecord.employeeId) {
      alert('الرجاء اختيار الموظف');
      return;
    }
    
    // Check if record already exists for this date and employee
    const exists = attendance.find(a => a.employeeId === newRecord.employeeId && a.date === newRecord.date);
    if (exists) {
      alert('يوجد سجل حضور لهذا الموظف في هذا التاريخ');
      return;
    }

    addAttendance(newRecord as any);
    setIsAddModalOpen(false);
    setNewRecord({
      employeeId: '',
      date: selectedDate,
      status: 'حاضر',
      checkIn: '08:00',
      checkOut: '16:00'
    });
  };

  const handleEditRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRecord) {
      updateAttendance(editingRecord.id, editingRecord);
      setIsEditModalOpen(false);
      setEditingRecord(null);
    }
  };

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<string | null>(null);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: 'الكل'
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDeleteRecord = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setRecordToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (recordToDelete) {
      deleteAttendance(recordToDelete);
      setIsDeleteModalOpen(false);
      setRecordToDelete(null);
    }
  };

  const filteredAttendance = useMemo(() => {
    return attendance.filter(record => {
      // If user is an employee, only show their own records
      if (currentUser?.role === 'Employee' && currentEmployee && record.employeeId !== currentEmployee.id) {
        return false;
      }
      const emp = employees.find(e => e.id === record.employeeId);
      const matchesSearch = emp && (emp.name.includes(searchTerm) || emp.id.includes(searchTerm));
      const matchesDate = record.date === selectedDate;
      const matchesStatus = filters.status === 'الكل' || record.status === filters.status;
      return matchesSearch && matchesDate && matchesStatus;
    });
  }, [attendance, employees, searchTerm, selectedDate, filters, currentUser, currentEmployee]);

  const handleExport = () => {
    const exportData = filteredAttendance.map(record => {
      const emp = employees.find(e => e.id === record.employeeId);
      return {
        'معرف الموظف': record.employeeId,
        'اسم الموظف': emp ? emp.name : 'غير معروف',
        'التاريخ': record.date,
        'الحالة': record.status,
        'وقت الحضور': record.checkIn || '',
        'وقت الانصراف': record.checkOut || ''
      };
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "الحضور والانصراف");
    XLSX.writeFile(wb, `attendance_export_${selectedDate}.xlsx`);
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
          const date = row['التاريخ'];
          
          if (empId && date) {
            const emp = employees.find(e => e.id === empId);
            if (emp) {
              // Check if record already exists
              const existingRecord = attendance.find(a => a.employeeId === empId && a.date === date);
              if (existingRecord) {
                updateAttendance(existingRecord.id, {
                  status: row['الحالة'] || existingRecord.status,
                  checkIn: row['وقت الحضور'] || existingRecord.checkIn,
                  checkOut: row['وقت الانصراف'] || existingRecord.checkOut
                });
              } else {
                addAttendance({
                  employeeId: empId,
                  date: date,
                  status: row['الحالة'] || 'حاضر',
                  checkIn: row['وقت الحضور'] || '',
                  checkOut: row['وقت الانصراف'] || ''
                } as any);
              }
              importedCount++;
            }
          }
        });

        if (fileInputRef.current) fileInputRef.current.value = '';
        alert(`تم استيراد/تحديث ${importedCount} سجل حضور بنجاح.`);
      } catch (error) {
        console.error("Error importing file:", error);
        alert("حدث خطأ أثناء استيراد الملف. يرجى التأكد من صيغة الملف.");
      }
    };
    reader.readAsBinaryString(file);
  };

  const presentCount = attendance.filter(a => a.date === selectedDate && a.status === 'حاضر').length;
  const absentCount = attendance.filter(a => a.date === selectedDate && a.status === 'غائب').length;
  const lateCount = attendance.filter(a => a.date === selectedDate && a.status === 'متأخر').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-500" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">الحضور والانصراف</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">متابعة سجلات الحضور اليومية للموظفين.</p>
        </div>
        <div className="flex items-center gap-2">
          <input 
            type="file" 
            accept=".xlsx, .xls" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleImport}
          />
          {canAddAttendance && (
            <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="dark:border-zinc-700 dark:text-zinc-300">
              <Upload className="h-4 w-4 ml-2" />
              استيراد
            </Button>
          )}
          <Button variant="outline" onClick={handleExport} className="dark:border-zinc-700 dark:text-zinc-300">
            <Download className="h-4 w-4 ml-2" />
            تصدير
          </Button>
          <Input 
            type="date" 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-auto bg-white dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl"
          />
          {canAddAttendance && (
            <Button onClick={() => setIsAddModalOpen(true)} className="bg-violet-600 hover:bg-violet-700 text-white group rounded-xl shadow-lg shadow-violet-500/20">
              <Plus className="h-4 w-4 ml-2 transition-transform duration-300 group-hover:rotate-90 group-hover:scale-125" />
              تسجيل حضور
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

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 rounded-2xl overflow-hidden">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 rounded-2xl">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">إجمالي الموظفين</p>
              <h3 className="text-2xl font-extrabold text-zinc-900 dark:text-white mt-1">{employees.length}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 rounded-2xl overflow-hidden">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">حاضر</p>
              <h3 className="text-2xl font-extrabold text-zinc-900 dark:text-white mt-1">{presentCount}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 rounded-2xl overflow-hidden">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-2xl">
              <XCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">غائب</p>
              <h3 className="text-2xl font-extrabold text-zinc-900 dark:text-white mt-1">{absentCount}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 rounded-2xl overflow-hidden">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-2xl">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">متأخر</p>
              <h3 className="text-2xl font-extrabold text-zinc-900 dark:text-white mt-1">{lateCount}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="border-b border-zinc-100 dark:border-zinc-800 pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-bold text-zinc-800 dark:text-white">سجل اليوم ({selectedDate})</CardTitle>
            <div className="relative w-64 group/search">
              <Search className="absolute right-3 top-2.5 h-4 w-4 text-zinc-400 dark:text-zinc-500 transition-colors duration-300 group-focus-within/search:text-violet-600 dark:group-focus-within/search:text-violet-400" />
              <Input 
                placeholder="البحث باسم الموظف..." 
                className="pr-9 bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 transition-all duration-300 focus:bg-white dark:focus:bg-zinc-800 focus:ring-2 focus:ring-violet-500/20 dark:text-white dark:placeholder:text-zinc-500 rounded-xl" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 border-zinc-200 dark:border-zinc-800">
                <TableHead className="text-right dark:text-zinc-400">الموظف</TableHead>
                <TableHead className="text-right dark:text-zinc-400">الإدارة</TableHead>
                <TableHead className="text-right dark:text-zinc-400">الحالة</TableHead>
                <TableHead className="text-right dark:text-zinc-400">وقت الحضور</TableHead>
                <TableHead className="text-right dark:text-zinc-400">وقت الانصراف</TableHead>
                <TableHead className="text-right w-[100px] dark:text-zinc-400">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAttendance.map((record) => {
                const emp = employees.find(e => e.id === record.employeeId);
                return (
                  <TableRow key={record.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors border-zinc-200 dark:border-zinc-800">
                    <TableCell>
                      <div className="font-bold text-zinc-900 dark:text-white">{emp?.name || 'غير معروف'}</div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400">{emp?.id}</div>
                    </TableCell>
                    <TableCell className="text-zinc-600 dark:text-zinc-400 font-medium">{emp?.department}</TableCell>
                    <TableCell>
                      <Badge variant={
                        record.status === 'حاضر' ? 'success' : 
                        record.status === 'غائب' ? 'destructive' :
                        record.status === 'متأخر' ? 'warning' : 'secondary'
                      } className={cn(
                        "rounded-full px-3 py-1 font-bold border-none",
                        record.status === 'حاضر' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400' : 
                        record.status === 'غائب' ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-400' :
                        record.status === 'متأخر' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400' :
                        'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-400'
                      )}>
                        {record.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-zinc-600 dark:text-zinc-400 font-mono" dir="ltr">{record.checkIn || '-'}</TableCell>
                    <TableCell className="text-zinc-600 dark:text-zinc-400 font-mono" dir="ltr">{record.checkOut || '-'}</TableCell>
                    <TableCell>
                      {(canEditAttendance || canDeleteAttendance) && (
                        <div className="flex items-center gap-2">
                          {canEditAttendance && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-zinc-400 dark:text-zinc-500 hover:text-violet-600 dark:hover:text-violet-400 rounded-xl"
                              onClick={() => {
                                setEditingRecord(record);
                                setIsEditModalOpen(true);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          )}
                          {canDeleteAttendance && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-zinc-400 dark:text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl"
                              onClick={(e) => handleDeleteRecord(record.id, e)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {filteredAttendance.length === 0 && (
                <TableRow className="border-zinc-200 dark:border-zinc-800">
                  <TableCell colSpan={6} className="text-center text-zinc-500 dark:text-zinc-400 py-12">لا توجد سجلات حضور لهذا اليوم</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Filter Modal */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl w-full max-w-md border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Filter className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                تصفية الحضور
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
                  <option value="حاضر">حاضر</option>
                  <option value="غائب">غائب</option>
                  <option value="متأخر">متأخر</option>
                  <option value="إجازة">إجازة</option>
                </select>
              </div>
              <div className="pt-4 flex gap-3">
                <Button onClick={() => setIsFilterModalOpen(false)} className="flex-1 bg-violet-600 hover:bg-violet-700 text-white rounded-xl">تطبيق الفلاتر</Button>
                <Button onClick={() => {
                  setFilters({ status: 'الكل' });
                  setIsFilterModalOpen(false);
                }} variant="outline" className="flex-1 rounded-xl">إعادة ضبط</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Record Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">تسجيل حضور يدوي</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsAddModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form id="add-record-form" onSubmit={handleAddRecord} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الموظف</label>
                  <select 
                    required 
                    disabled={currentUser?.role === 'Employee'}
                    className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white disabled:opacity-50" 
                    value={newRecord.employeeId} 
                    onChange={e => setNewRecord({...newRecord, employeeId: e.target.value})}
                  >
                    <option value="" className="dark:bg-zinc-800">اختر الموظف...</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id} className="dark:bg-zinc-800">{emp.name} - {emp.department}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">التاريخ</label>
                  <Input required type="date" value={newRecord.date} onChange={e => setNewRecord({...newRecord, date: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الحالة</label>
                  <select 
                    required 
                    className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                    value={newRecord.status} 
                    onChange={e => setNewRecord({...newRecord, status: e.target.value})}
                  >
                    <option value="حاضر" className="dark:bg-zinc-800">حاضر</option>
                    <option value="غائب" className="dark:bg-zinc-800">غائب</option>
                    <option value="متأخر" className="dark:bg-zinc-800">متأخر</option>
                    <option value="إجازة" className="dark:bg-zinc-800">إجازة</option>
                  </select>
                </div>
                {newRecord.status !== 'غائب' && newRecord.status !== 'إجازة' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">وقت الحضور</label>
                      <Input type="time" value={newRecord.checkIn} onChange={e => setNewRecord({...newRecord, checkIn: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">وقت الانصراف</label>
                      <Input type="time" value={newRecord.checkOut} onChange={e => setNewRecord({...newRecord, checkOut: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                    </div>
                  </div>
                )}
              </form>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)} className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">إلغاء</Button>
              <Button type="submit" form="add-record-form" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20">حفظ السجل</Button>
            </div>
          </div>
        </div>
      )}
      {/* Edit Record Modal */}
      {isEditModalOpen && editingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">تعديل سجل الحضور</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsEditModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form id="edit-record-form" onSubmit={handleEditRecord} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الموظف</label>
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm font-bold dark:text-white">
                    {employees.find(e => e.id === editingRecord.employeeId)?.name}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">التاريخ</label>
                  <Input required type="date" value={editingRecord.date} onChange={e => setEditingRecord({...editingRecord, date: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الحالة</label>
                  <select 
                    required 
                    className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                    value={editingRecord.status} 
                    onChange={e => setEditingRecord({...editingRecord, status: e.target.value})}
                  >
                    <option value="حاضر" className="dark:bg-zinc-800">حاضر</option>
                    <option value="غائب" className="dark:bg-zinc-800">غائب</option>
                    <option value="متأخر" className="dark:bg-zinc-800">متأخر</option>
                    <option value="إجازة" className="dark:bg-zinc-800">إجازة</option>
                  </select>
                </div>
                {editingRecord.status !== 'غائب' && editingRecord.status !== 'إجازة' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">وقت الحضور</label>
                      <Input type="time" value={editingRecord.checkIn} onChange={e => setEditingRecord({...editingRecord, checkIn: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">وقت الانصراف</label>
                      <Input type="time" value={editingRecord.checkOut} onChange={e => setEditingRecord({...editingRecord, checkOut: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                    </div>
                  </div>
                )}
              </form>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)} className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">إلغاء</Button>
              <Button type="submit" form="edit-record-form" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20">حفظ التعديلات</Button>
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
                هل أنت متأكد من رغبتك في حذف هذا السجل؟ لا يمكن التراجع عن هذا الإجراء.
              </p>
            </div>
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex flex-row-reverse gap-2">
              <Button 
                variant="destructive" 
                onClick={confirmDelete}
                className="flex-1"
              >
                حذف السجل
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setRecordToDelete(null);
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
