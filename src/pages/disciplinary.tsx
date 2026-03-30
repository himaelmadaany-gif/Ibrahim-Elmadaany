import React, { useState, useRef, useMemo } from 'react';
import { Gavel, AlertTriangle, FileWarning, TrendingDown, Plus, Search, ShieldAlert, CheckCircle2, Edit, Trash2, XCircle, Upload, Download, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { useAppContext } from '@/context/AppContext';
import * as XLSX from 'xlsx';

const initialViolations: any[] = [];

export function Disciplinary() {
  const { employees, updateEmployee, violations, addViolation, updateViolation, deleteViolation } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: 'الكل',
    impact: 'الكل'
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredViolations = useMemo(() => {
    return violations.filter(v => {
      const matchesSearch = v.employeeName.includes(searchTerm) || v.type.includes(searchTerm) || v.id.includes(searchTerm);
      const matchesStatus = filters.status === 'الكل' || v.status === filters.status;
      const matchesImpact = filters.impact === 'الكل' || v.impact === filters.impact;
      
      return matchesSearch && matchesStatus && matchesImpact;
    });
  }, [violations, searchTerm, filters]);

  const handleExport = () => {
    const exportData = filteredViolations.map(v => ({
      'رقم المرجع': v.id,
      'معرف الموظف': v.employeeId,
      'اسم الموظف': v.employeeName,
      'التاريخ': v.date,
      'نوع المخالفة': v.type,
      'النقاط المخصومة': v.points,
      'الحالة': v.status,
      'الأثر': v.impact
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "المخالفات");
    XLSX.writeFile(wb, "disciplinary_export.xlsx");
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

        data.forEach((row: any) => {
          addViolation({
            employeeId: row['معرف الموظف'] || '',
            employeeName: row['اسم الموظف'] || 'غير معروف',
            date: row['التاريخ'] || new Date().toISOString().split('T')[0],
            type: row['نوع المخالفة'] || 'مخالفة عامة',
            points: parseInt(row['النقاط المخصومة']) || 0,
            status: row['الحالة'] || 'إنذار أول',
            impact: row['الأثر'] || 'منخفض'
          });
          
          if (row['معرف الموظف']) {
            const emp = employees.find(e => e.id === row['معرف الموظف']);
            if (emp) {
              updateEmployee(emp.id, { violationsCount: (emp.violationsCount || 0) + 1 });
            }
          }
        });

        if (fileInputRef.current) fileInputRef.current.value = '';
      } catch (error) {
        console.error("Error importing file:", error);
        alert("حدث خطأ أثناء استيراد الملف. يرجى التأكد من صيغة الملف.");
      }
    };
    reader.readAsBinaryString(file);
  };

  const [editingViolation, setEditingViolation] = useState<any>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newViolation, setNewViolation] = useState<any>({
    employeeId: '',
    employeeName: '',
    date: new Date().toISOString().split('T')[0],
    type: '',
    points: 0,
    status: 'إنذار أول',
    impact: 'منخفض'
  });
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = () => {
    const violationToDelete = violations.find(v => v.id === deletingId);
    if (violationToDelete && violationToDelete.employeeId) {
      const emp = employees.find(e => e.id === violationToDelete.employeeId);
      if (emp) {
        updateEmployee(emp.id, { violationsCount: Math.max(0, (emp.violationsCount || 0) - 1) });
      }
    }
    if (deletingId) {
      deleteViolation(deletingId);
      setDeletingId(null);
    }
  };

  const handleSaveEdit = () => {
    if (editingViolation) {
      updateViolation(editingViolation.id, editingViolation);
      setEditingViolation(null);
    }
  };

  const handleAddViolation = () => {
    if (newViolation.employeeId && newViolation.type) {
      const emp = employees.find(e => e.id === newViolation.employeeId);
      addViolation({
        employeeId: newViolation.employeeId,
        employeeName: emp ? emp.name : newViolation.employeeName || '',
        date: newViolation.date || '',
        type: newViolation.type,
        points: newViolation.points || 0,
        status: newViolation.status || 'إنذار أول',
        impact: newViolation.impact || 'منخفض'
      });
      
      if (emp) {
        updateEmployee(emp.id, { violationsCount: (emp.violationsCount || 0) + 1 });
      }
      
      setIsAddModalOpen(false);
      setNewViolation({
        employeeId: '',
        employeeName: '',
        date: new Date().toISOString().split('T')[0],
        type: '',
        points: 0,
        status: 'إنذار أول',
        impact: 'منخفض'
      });
    }
  };

  const getImpactBadge = (impact: string) => {
    switch (impact) {
      case 'منخفض':
        return <span className="px-2 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">منخفض</span>;
      case 'متوسط':
        return <span className="px-2 py-1 rounded-md text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30">متوسط</span>;
      case 'عالي':
        return <span className="px-2 py-1 rounded-md text-xs font-medium bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-400 border border-red-200 dark:border-red-500/30">عالي</span>;
      default:
        return <span>{impact}</span>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500" dir="rtl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <Gavel className="h-8 w-8 text-rose-600 dark:text-rose-400" />
            المخالفات والجزاءات
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            تتبع المخالفات، تسجيل الإنذارات، ونظام النقاط لتقييم السلوكيات وربطها بالأداء.
          </p>
        </div>
        <div className="flex gap-2">
          <input 
            type="file" 
            accept=".xlsx, .xls" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleImport}
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="dark:border-slate-700 dark:text-slate-300">
            <Upload className="h-4 w-4 ml-2" />
            استيراد
          </Button>
          <Button variant="outline" onClick={handleExport} className="dark:border-slate-700 dark:text-slate-300">
            <Download className="h-4 w-4 ml-2" />
            تصدير
          </Button>
          <Button onClick={() => setIsAddModalOpen(true)} className="bg-rose-600 hover:bg-rose-700 text-white shadow-md">
            <Plus className="h-4 w-4 ml-2" />
            تسجيل مخالفة
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-rose-100 dark:bg-rose-500/20 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
            </div>
            <h3 className="font-semibold text-slate-700 dark:text-slate-300">إجمالي المخالفات</h3>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{violations.length}</p>
          <p className="text-xs text-slate-500 mt-1">هذا الشهر</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-amber-100 dark:bg-amber-500/20 rounded-lg">
              <FileWarning className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <h3 className="font-semibold text-slate-700 dark:text-slate-300">إنذارات نشطة</h3>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{violations.filter(v => v.status !== 'مغلق').length}</p>
          <p className="text-xs text-slate-500 mt-1">تتطلب متابعة</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-500/20 rounded-lg">
              <TrendingDown className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h3 className="font-semibold text-slate-700 dark:text-slate-300">تأثير على الأداء</h3>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">-12%</p>
          <p className="text-xs text-slate-500 mt-1">متوسط الانخفاض</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-500/20 rounded-lg">
              <ShieldAlert className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="font-semibold text-slate-700 dark:text-slate-300">حالة الانضباط</h3>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">94%</p>
          <p className="text-xs text-slate-500 mt-1">مؤشر الشركة العام</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
          <div className="relative w-full sm:w-72">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="بحث عن موظف أو نوع المخالفة..." 
              className="pr-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" onClick={() => setIsFilterModalOpen(true)} className="w-full sm:w-auto dark:border-slate-700 dark:text-slate-300">
            <Filter className="h-4 w-4 ml-2" />
            تصفية
          </Button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-900/50">
              <TableRow>
                <TableHead className="text-right">رقم المرجع</TableHead>
                <TableHead className="text-right">الموظف</TableHead>
                <TableHead className="text-right">التاريخ</TableHead>
                <TableHead className="text-right">نوع المخالفة</TableHead>
                <TableHead className="text-right">النقاط المخصومة</TableHead>
                <TableHead className="text-right">الإجراء المتخذ (الحالة)</TableHead>
                <TableHead className="text-right">الأثر</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredViolations.map((violation) => (
                <TableRow key={violation.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <TableCell className="font-medium text-slate-900 dark:text-white">{violation.id}</TableCell>
                  <TableCell>{violation.employeeName}</TableCell>
                  <TableCell>{violation.date}</TableCell>
                  <TableCell>{violation.type}</TableCell>
                  <TableCell>
                    <span className="text-rose-600 dark:text-rose-400 font-bold">-{violation.points}</span>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
                      {violation.status}
                    </span>
                  </TableCell>
                  <TableCell>{getImpactBadge(violation.impact)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setEditingViolation(violation)} className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-500/10">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeletingId(violation.id)} className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-500/10">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredViolations.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-slate-500">لا توجد مخالفات مطابقة للبحث</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">تسجيل مخالفة جديدة</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الموظف</label>
                <select 
                  value={newViolation.employeeId}
                  onChange={(e) => setNewViolation({...newViolation, employeeId: e.target.value})}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="">اختر الموظف...</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">التاريخ</label>
                  <Input 
                    type="date"
                    value={newViolation.date} 
                    onChange={(e) => setNewViolation({...newViolation, date: e.target.value})}
                    className="rounded-xl" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">النقاط المخصومة</label>
                  <Input 
                    type="number"
                    value={newViolation.points} 
                    onChange={(e) => setNewViolation({...newViolation, points: parseInt(e.target.value) || 0})}
                    className="rounded-xl" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">نوع المخالفة</label>
                <Input 
                  value={newViolation.type} 
                  onChange={(e) => setNewViolation({...newViolation, type: e.target.value})}
                  className="rounded-xl" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الحالة</label>
                  <select 
                    value={newViolation.status}
                    onChange={(e) => setNewViolation({...newViolation, status: e.target.value})}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="إنذار أول">إنذار أول</option>
                    <option value="إنذار نهائي">إنذار نهائي</option>
                    <option value="إيقاف عن العمل">إيقاف عن العمل</option>
                    <option value="مغلق">مغلق</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الأثر</label>
                  <select 
                    value={newViolation.impact}
                    onChange={(e) => setNewViolation({...newViolation, impact: e.target.value})}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="منخفض">منخفض</option>
                    <option value="متوسط">متوسط</option>
                    <option value="عالي">عالي</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <Button onClick={handleAddViolation} disabled={!newViolation.employeeId || !newViolation.type} className="flex-1 bg-rose-600 hover:bg-rose-700 text-white rounded-xl">حفظ</Button>
                <Button onClick={() => setIsAddModalOpen(false)} variant="outline" className="flex-1 rounded-xl">إلغاء</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingViolation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">تعديل المخالفة</h3>
              <button onClick={() => setEditingViolation(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الموظف</label>
                <select 
                  value={editingViolation.employeeId || ''}
                  onChange={(e) => {
                    const emp = employees.find(emp => emp.id === e.target.value);
                    setEditingViolation({...editingViolation, employeeId: e.target.value, employeeName: emp ? emp.name : editingViolation.employeeName});
                  }}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="">اختر الموظف...</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">التاريخ</label>
                  <Input 
                    type="date"
                    value={editingViolation.date} 
                    onChange={(e) => setEditingViolation({...editingViolation, date: e.target.value})}
                    className="rounded-xl" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">النقاط المخصومة</label>
                  <Input 
                    type="number"
                    value={editingViolation.points} 
                    onChange={(e) => setEditingViolation({...editingViolation, points: parseInt(e.target.value) || 0})}
                    className="rounded-xl" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">نوع المخالفة</label>
                <Input 
                  value={editingViolation.type} 
                  onChange={(e) => setEditingViolation({...editingViolation, type: e.target.value})}
                  className="rounded-xl" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الحالة</label>
                  <select 
                    value={editingViolation.status}
                    onChange={(e) => setEditingViolation({...editingViolation, status: e.target.value})}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="إنذار أول">إنذار أول</option>
                    <option value="إنذار نهائي">إنذار نهائي</option>
                    <option value="إيقاف عن العمل">إيقاف عن العمل</option>
                    <option value="مغلق">مغلق</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الأثر</label>
                  <select 
                    value={editingViolation.impact}
                    onChange={(e) => setEditingViolation({...editingViolation, impact: e.target.value})}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="منخفض">منخفض</option>
                    <option value="متوسط">متوسط</option>
                    <option value="عالي">عالي</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <Button onClick={handleSaveEdit} className="flex-1 bg-rose-600 hover:bg-rose-700 text-white rounded-xl">حفظ التعديلات</Button>
                <Button onClick={() => setEditingViolation(null)} variant="outline" className="flex-1 rounded-xl">إلغاء</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter Modal */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Filter className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                تصفية المخالفات
              </h3>
              <button onClick={() => setIsFilterModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الحالة</label>
                <select 
                  value={filters.status}
                  onChange={(e) => setFilters({...filters, status: e.target.value})}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="الكل">الكل</option>
                  <option value="إنذار أول">إنذار أول</option>
                  <option value="إنذار نهائي">إنذار نهائي</option>
                  <option value="إيقاف عن العمل">إيقاف عن العمل</option>
                  <option value="مغلق">مغلق</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الأثر</label>
                <select 
                  value={filters.impact}
                  onChange={(e) => setFilters({...filters, impact: e.target.value})}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="الكل">الكل</option>
                  <option value="منخفض">منخفض</option>
                  <option value="متوسط">متوسط</option>
                  <option value="عالي">عالي</option>
                </select>
              </div>
              <div className="pt-4 flex gap-3">
                <Button onClick={() => setIsFilterModalOpen(false)} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl">تطبيق الفلاتر</Button>
                <Button onClick={() => {
                  setFilters({ status: 'الكل', impact: 'الكل' });
                  setIsFilterModalOpen(false);
                }} variant="outline" className="flex-1 rounded-xl">إعادة ضبط</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-sm border border-slate-200 dark:border-slate-800 overflow-hidden p-6 text-center">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">تأكيد الحذف</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              هل أنت متأكد من رغبتك في حذف هذه المخالفة؟ لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="flex gap-3">
              <Button onClick={handleDelete} className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-xl">حذف</Button>
              <Button onClick={() => setDeletingId(null)} variant="outline" className="flex-1 rounded-xl">إلغاء</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
