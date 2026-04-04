import React, { useState, useMemo, useRef } from 'react';
import { Calendar, Plus, Search, Edit, Trash2, Download, FileSpreadsheet, FileText, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAppContext } from '@/context/AppContext';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import domtoimage from 'dom-to-image-more';

export function Timesheet() {
  const { employees, timesheets, addTimesheet, updateTimesheet, deleteTimesheet, addNotification, currentUser } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Find the employee record for the current user
  const currentEmployee = React.useMemo(() => {
    if (!currentUser) return null;
    return employees.find(e => e.email === currentUser.email);
  }, [currentUser, employees]);

  // Default to current month
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTimesheet, setEditingTimesheet] = useState<any>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    employeeId: currentEmployee ? currentEmployee.id : '',
    month: currentMonth,
    workingDays: 30,
    absenceDays: 0,
    holidayDays: 0,
    leaveDays: 0,
    earlyLeaveHours: 0,
    delayHours: 0,
    overtimeHours: 0,
    netOvertimeHours: 0,
    notes: ''
  });

  // Reset employeeId when modal opens if user is an employee
  React.useEffect(() => {
    if (isAddModalOpen && currentEmployee && currentUser?.role === 'Employee') {
      setFormData(prev => ({ ...prev, employeeId: currentEmployee.id }));
    }
  }, [isAddModalOpen, currentEmployee, currentUser]);

  const filteredTimesheets = useMemo(() => {
    return timesheets
      .filter(t => {
        // If user is an employee, only show their own records
        if (currentUser?.role === 'Employee' && currentEmployee && t.employeeId !== currentEmployee.id) {
          return false;
        }
        const matchesSearch = t.employeeName.includes(searchTerm) || t.jobTitle.includes(searchTerm);
        const matchesMonth = t.month === selectedMonth;
        return matchesSearch && matchesMonth;
      })
      .sort((a, b) => a.id.localeCompare(b.id)); // Sort sequentially by ID (which contains timestamp)
  }, [timesheets, searchTerm, selectedMonth, currentUser, currentEmployee]);

  const handleSave = (addAnother = false) => {
    const employee = employees.find(e => e.id === formData.employeeId);
    if (!employee) {
      addNotification('الرجاء اختيار الموظف', 'error');
      return;
    }

    if (editingTimesheet) {
      updateTimesheet(editingTimesheet.id, {
        ...formData,
        employeeName: employee.name,
        jobTitle: employee.role || ''
      });
      addNotification('تم تحديث السجل بنجاح', 'success');
    } else {
      addTimesheet({
        ...formData,
        employeeName: employee.name,
        jobTitle: employee.role || ''
      });
      addNotification('تم إضافة السجل بنجاح', 'success');
    }
    
    if (addAnother) {
      resetForm();
      // Keep modal open, clear employee selection to add next one
    } else {
      setIsAddModalOpen(false);
      setEditingTimesheet(null);
      resetForm();
    }
  };

  const handleEdit = (timesheet: any) => {
    setEditingTimesheet(timesheet);
    setFormData({
      employeeId: timesheet.employeeId,
      month: timesheet.month,
      workingDays: timesheet.workingDays,
      absenceDays: timesheet.absenceDays,
      holidayDays: timesheet.holidayDays,
      leaveDays: timesheet.leaveDays,
      earlyLeaveHours: timesheet.earlyLeaveHours,
      delayHours: timesheet.delayHours,
      overtimeHours: timesheet.overtimeHours,
      netOvertimeHours: timesheet.netOvertimeHours,
      notes: timesheet.notes || ''
    });
    setIsAddModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      employeeId: '',
      month: selectedMonth,
      workingDays: 30,
      absenceDays: 0,
      holidayDays: 0,
      leaveDays: 0,
      earlyLeaveHours: 0,
      delayHours: 0,
      overtimeHours: 0,
      netOvertimeHours: 0,
      notes: ''
    });
  };

  const handleEmployeeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const empId = e.target.value;
    setFormData({ ...formData, employeeId: empId });
  };

  // Format month for display
  const getMonthName = (monthStr: string) => {
    if (!monthStr) return '';
    const [year, month] = monthStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' });
  };

  const exportToExcel = () => {
    const data = filteredTimesheets.map((t, index) => ({
      'ت': index + 1,
      'الاسم': t.employeeName,
      'المسمى الوظيفي': t.jobTitle,
      'أيام العمل / الحضور': t.workingDays,
      'أيام الغياب': t.absenceDays,
      'أيام العطل': t.holidayDays,
      'الاجازات': t.leaveDays,
      'ساعات الخروج مبكر': t.earlyLeaveHours,
      'ساعات التأخير': t.delayHours,
      'ساعات إضافية': t.overtimeHours,
      'صافي ساعات الاضافي': t.netOvertimeHours,
      'ملاحظات': t.notes || ''
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    ws['!dir'] = 'rtl'; // Right to left
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'كشف الدوام');
    XLSX.writeFile(wb, `كشف_الدوام_${selectedMonth}.xlsx`);
  };

  const exportToPDF = async () => {
    const element = document.getElementById('pdf-content');
    if (!element) return;

    try {
      // Temporarily hide elements with print:hidden class for the canvas capture
      const hiddenElements = element.querySelectorAll('.print\\:hidden');
      hiddenElements.forEach(el => {
        (el as HTMLElement).style.display = 'none';
      });
      
      // Temporarily show elements with print:block class
      const printBlockElements = element.querySelectorAll('.print\\:block');
      printBlockElements.forEach(el => {
        (el as HTMLElement).classList.remove('hidden');
      });

      const imgData = await domtoimage.toPng(element, {
        bgcolor: '#ffffff',
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left'
        }
      });

      // Restore hidden elements
      hiddenElements.forEach(el => {
        (el as HTMLElement).style.display = '';
      });
      
      // Restore print block elements
      printBlockElements.forEach(el => {
        (el as HTMLElement).classList.add('hidden');
      });

      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      // Create an image object to get its dimensions
      const img = new Image();
      img.src = imgData;
      await new Promise((resolve) => {
        img.onload = resolve;
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (img.height * pdfWidth) / img.width;

      pdf.addImage(imgData, 'PNG', 5, 10, pdfWidth - 10, pdfHeight - 10);
      pdf.save(`كشف_الدوام_${selectedMonth}.pdf`);
      
      addNotification('تم تصدير ملف PDF بنجاح', 'success');
    } catch (error) {
      console.error('Error generating PDF:', error);
      addNotification('حدث خطأ أثناء تصدير ملف PDF', 'error');
    }
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        let importedCount = 0;
        let skippedCount = 0;

        // Process sequentially to avoid race conditions with state/firebase
        for (const row of data as any[]) {
          const empName = row['الاسم']?.toString().trim();
          if (!empName) continue;

          // Find employee by name (case insensitive and trimmed)
          const employee = employees.find(e => e.name.trim().toLowerCase() === empName.toLowerCase());
          if (!employee) {
            skippedCount++;
            continue;
          }

          const parseNum = (val: any, defaultVal = 0) => {
            if (val === undefined || val === null || val === '') return defaultVal;
            const parsed = parseFloat(val);
            return isNaN(parsed) ? defaultVal : parsed;
          };

          const newTimesheet = {
            employeeId: employee.id,
            employeeName: employee.name,
            jobTitle: employee.role || row['المسمى الوظيفي'] || '',
            month: selectedMonth,
            workingDays: parseNum(row['أيام العمل / الحضور'], 30),
            absenceDays: parseNum(row['أيام الغياب'], 0),
            holidayDays: parseNum(row['أيام العطل'], 0),
            leaveDays: parseNum(row['الاجازات'], 0),
            earlyLeaveHours: parseNum(row['ساعات الخروج مبكر'], 0),
            delayHours: parseNum(row['ساعات التأخير'], 0),
            overtimeHours: parseNum(row['ساعات إضافية'], 0),
            netOvertimeHours: parseNum(row['صافي ساعات الاضافي'], 0),
            notes: row['ملاحظات'] || ''
          };

          // Check if a record already exists for this employee and month
          const existing = timesheets.find(t => t.employeeId === employee.id && t.month === selectedMonth);
          if (existing) {
            await updateTimesheet(existing.id, newTimesheet);
          } else {
            await addTimesheet(newTimesheet);
          }
          importedCount++;
        }

        if (importedCount > 0) {
          addNotification(`تم استيراد ${importedCount} سجل بنجاح.${skippedCount > 0 ? `\nتم تخطي ${skippedCount} سجل لعدم تطابق اسم الموظف.` : ''}`, 'success');
        } else if (skippedCount > 0) {
          addNotification(`لم يتم استيراد أي سجل. تم تخطي ${skippedCount} سجل لعدم تطابق الأسماء.`, 'warning');
        } else {
          addNotification('لم يتم العثور على بيانات صالحة للاستيراد.', 'info');
        }
      } catch (error) {
        console.error('Error importing Excel:', error);
        addNotification('حدث خطأ أثناء استيراد الملف. تأكد من صحة التنسيق.', 'error');
      }
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="space-y-6">
      <div id="pdf-content" className="space-y-6">
        {/* Print-only title */}
        <div className="hidden print:block text-center mb-8" id="pdf-header">
          <h1 className="text-3xl font-bold text-black mb-2">كشف الدوام</h1>
          <h2 className="text-xl text-gray-700">لشهر {getMonthName(selectedMonth)}</h2>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-primary" />
            كشف الدوام لشهر {getMonthName(selectedMonth).split(' ')[0]} {getMonthName(selectedMonth).split(' ')[1]}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">إدارة وتتبع الحضور والانصراف الشهري للموظفين</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-40"
          />
          <Button onClick={() => {
            setEditingTimesheet(null);
            resetForm();
            setIsAddModalOpen(true);
          }} className="flex-1 sm:flex-none gap-2">
            <Plus className="w-4 h-4" />
            إضافة سجل
          </Button>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImportExcel} 
            accept=".xlsx, .xls" 
            className="hidden" 
          />
          <Button variant="outline" className="gap-2 text-blue-600 border-blue-600 hover:bg-blue-50" onClick={() => fileInputRef.current?.click()}>
            <Upload className="w-4 h-4" />
            استيراد
          </Button>

          <Button variant="outline" className="gap-2 text-green-600 border-green-600 hover:bg-green-50" onClick={exportToExcel}>
            <FileSpreadsheet className="w-4 h-4" />
            Excel
          </Button>
          <Button variant="outline" className="gap-2 text-red-600 border-red-600 hover:bg-red-50" onClick={exportToPDF}>
            <FileText className="w-4 h-4" />
            طباعة / PDF
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 print:hidden">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="بحث باسم الموظف أو المسمى الوظيفي..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-9"
          />
        </div>
      </div>

      <div id="timesheet-table-container" className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden print:shadow-none print:border-none">
        <div className="overflow-x-auto print:overflow-visible">
          <Table className="border-collapse w-full text-sm text-center print:text-[11px]">
            <TableHeader className="bg-[#c3d69b] dark:bg-[#4a5d23] text-black dark:text-white print:bg-[#c3d69b] print:text-black">
              <TableRow>
                <TableHead className="border border-gray-300 dark:border-gray-600 text-center font-bold py-3 w-12 print:border-black print:py-2">ت</TableHead>
                <TableHead className="border border-gray-300 dark:border-gray-600 text-center font-bold py-3 min-w-[150px] print:border-black print:py-2">الاسم</TableHead>
                <TableHead className="border border-gray-300 dark:border-gray-600 text-center font-bold py-3 min-w-[150px] print:border-black print:py-2">المسمى الوظيفي</TableHead>
                <TableHead className="border border-gray-300 dark:border-gray-600 text-center font-bold py-3 print:border-black print:py-2">أيام العمل<br/>الحضور</TableHead>
                <TableHead className="border border-gray-300 dark:border-gray-600 text-center font-bold py-3 print:border-black print:py-2">أيام الغياب</TableHead>
                <TableHead className="border border-gray-300 dark:border-gray-600 text-center font-bold py-3 print:border-black print:py-2">أيام العطل</TableHead>
                <TableHead className="border border-gray-300 dark:border-gray-600 text-center font-bold py-3 print:border-black print:py-2">الاجازات</TableHead>
                <TableHead className="border border-gray-300 dark:border-gray-600 text-center font-bold py-3 print:border-black print:py-2">ساعات الخروج مبكر</TableHead>
                <TableHead className="border border-gray-300 dark:border-gray-600 text-center font-bold py-3 print:border-black print:py-2">ساعات التأخير</TableHead>
                <TableHead className="border border-gray-300 dark:border-gray-600 text-center font-bold py-3 print:border-black print:py-2">ساعات إضافية</TableHead>
                <TableHead className="border border-gray-300 dark:border-gray-600 text-center font-bold py-3 print:border-black print:py-2">صافي ساعات الاضافي</TableHead>
                <TableHead className="border border-gray-300 dark:border-gray-600 text-center font-bold py-3 min-w-[150px] print:border-black print:py-2">ملاحظات</TableHead>
                <TableHead className="border border-gray-300 dark:border-gray-600 text-center font-bold py-3 print:hidden">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTimesheets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={13} className="text-center py-8 text-gray-500 dark:text-gray-400 border border-gray-300 dark:border-gray-600 print:border-black">
                    لا توجد سجلات لهذا الشهر
                  </TableCell>
                </TableRow>
              ) : (
                filteredTimesheets.map((timesheet, index) => (
                  <TableRow key={timesheet.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 print:break-inside-avoid">
                    <TableCell className="border border-gray-300 dark:border-gray-600 font-medium print:border-black print:py-1">{index + 1}</TableCell>
                    <TableCell className="border border-gray-300 dark:border-gray-600 font-bold print:border-black print:py-1">{timesheet.employeeName}</TableCell>
                    <TableCell className="border border-gray-300 dark:border-gray-600 print:border-black print:py-1">{timesheet.jobTitle}</TableCell>
                    <TableCell className="border border-gray-300 dark:border-gray-600 font-bold print:border-black print:py-1">{timesheet.workingDays}</TableCell>
                    <TableCell className="border border-gray-300 dark:border-gray-600 font-bold print:border-black print:py-1">{timesheet.absenceDays}</TableCell>
                    <TableCell className="border border-gray-300 dark:border-gray-600 font-bold print:border-black print:py-1">{timesheet.holidayDays}</TableCell>
                    <TableCell className="border border-gray-300 dark:border-gray-600 font-bold print:border-black print:py-1">{timesheet.leaveDays}</TableCell>
                    <TableCell className="border border-gray-300 dark:border-gray-600 font-bold print:border-black print:py-1">{timesheet.earlyLeaveHours}</TableCell>
                    <TableCell className="border border-gray-300 dark:border-gray-600 font-bold print:border-black print:py-1">{timesheet.delayHours}</TableCell>
                    <TableCell className="border border-gray-300 dark:border-gray-600 font-bold print:border-black print:py-1">{timesheet.overtimeHours}</TableCell>
                    <TableCell className="border border-gray-300 dark:border-gray-600 font-bold print:border-black print:py-1">{timesheet.netOvertimeHours}</TableCell>
                    <TableCell className="border border-gray-300 dark:border-gray-600 print:border-black print:py-1">{timesheet.notes}</TableCell>
                    <TableCell className="border border-gray-300 dark:border-gray-600 print:hidden">
                      <div className="flex items-center justify-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(timesheet)}>
                          <Edit className="w-4 h-4 text-blue-500" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteConfirmId(timesheet.id)}>
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl overflow-hidden my-8">
            <div className="p-6 border-b border-gray-100 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {editingTimesheet ? 'تعديل سجل الدوام' : 'إضافة سجل دوام جديد'}
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">الموظف</label>
                  <select
                    value={formData.employeeId}
                    onChange={handleEmployeeChange}
                    disabled={currentUser?.role === 'Employee'}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50"
                  >
                    <option value="">اختر الموظف...</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">الشهر</label>
                  <Input
                    type="month"
                    value={formData.month}
                    onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">أيام العمل / الحضور</label>
                  <Input
                    type="number"
                    min="0"
                    max="31"
                    value={formData.workingDays}
                    onChange={(e) => setFormData({ ...formData, workingDays: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">أيام الغياب</label>
                  <Input
                    type="number"
                    min="0"
                    max="31"
                    value={formData.absenceDays}
                    onChange={(e) => setFormData({ ...formData, absenceDays: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">أيام العطل</label>
                  <Input
                    type="number"
                    min="0"
                    max="31"
                    value={formData.holidayDays}
                    onChange={(e) => setFormData({ ...formData, holidayDays: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">الاجازات</label>
                  <Input
                    type="number"
                    min="0"
                    max="31"
                    value={formData.leaveDays}
                    onChange={(e) => setFormData({ ...formData, leaveDays: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">ساعات الخروج مبكر</label>
                  <Input
                    type="number"
                    min="0"
                    step="0.5"
                    value={formData.earlyLeaveHours}
                    onChange={(e) => {
                      const earlyLeaveHours = parseFloat(e.target.value) || 0;
                      const netOvertimeHours = formData.overtimeHours - (earlyLeaveHours + formData.delayHours);
                      setFormData({ ...formData, earlyLeaveHours, netOvertimeHours });
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">ساعات التأخير</label>
                  <Input
                    type="number"
                    min="0"
                    step="0.5"
                    value={formData.delayHours}
                    onChange={(e) => {
                      const delayHours = parseFloat(e.target.value) || 0;
                      const netOvertimeHours = formData.overtimeHours - (formData.earlyLeaveHours + delayHours);
                      setFormData({ ...formData, delayHours, netOvertimeHours });
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">ساعات إضافية</label>
                  <Input
                    type="number"
                    min="0"
                    step="0.5"
                    value={formData.overtimeHours}
                    onChange={(e) => {
                      const overtimeHours = parseFloat(e.target.value) || 0;
                      const netOvertimeHours = overtimeHours - (formData.earlyLeaveHours + formData.delayHours);
                      setFormData({ ...formData, overtimeHours, netOvertimeHours });
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">صافي ساعات الاضافي</label>
                  <Input
                    type="number"
                    step="0.5"
                    value={formData.netOvertimeHours}
                    readOnly
                    className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">ملاحظات</label>
                <Input
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="أي ملاحظات إضافية..."
                />
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 dark:border-gray-700 flex justify-end gap-3 bg-gray-50 dark:bg-gray-800/50">
              <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>إلغاء</Button>
              {!editingTimesheet && (
                <Button variant="secondary" onClick={() => handleSave(true)} className="bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50">
                  حفظ وإضافة جديد
                </Button>
              )}
              <Button onClick={() => handleSave(false)}>حفظ</Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">تأكيد الحذف</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">هل أنت متأكد من حذف هذا السجل؟ لا يمكن التراجع عن هذا الإجراء.</p>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>
                  إلغاء
                </Button>
                <Button variant="destructive" onClick={() => {
                  deleteTimesheet(deleteConfirmId);
                  addNotification('تم حذف السجل بنجاح', 'success');
                  setDeleteConfirmId(null);
                }}>
                  حذف
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
