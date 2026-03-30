import React, { useState, useRef, useMemo } from 'react';
import { HeartPulse, BatteryWarning, Coffee, Activity, AlertCircle, CheckCircle2, TrendingDown, Clock, Edit, Trash2, XCircle, Upload, Download, Filter, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useAppContext } from '@/context/AppContext';
import * as XLSX from 'xlsx';

export function Wellness() {
  const { employees, updateEmployee } = useAppContext();
  const [editingWellnessId, setEditingWellnessId] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: 'الكل'
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newWellnessData, setNewWellnessData] = useState({ employeeId: '', stressScore: 0, overtimeHours: 0 });

  const wellnessList = useMemo(() => {
    let list = employees.map(emp => {
      const stress = emp.stressScore || 0;
      const overtime = emp.overtimeMonthly || 0;
      
      let status = 'طبيعي';
      let aiSuggestion = 'الأداء ممتاز ومستوى الضغط طبيعي.';
      let trend = 'stable';

      if (stress >= 80) {
        status = 'خطر الإجهاد';
        aiSuggestion = 'اقتراح إجازة وتخفيف المهام الحالية فوراً.';
        trend = 'down';
      } else if (stress >= 60) {
        status = 'متوسط';
        aiSuggestion = 'مراقبة ساعات العمل الإضافية.';
        trend = 'stable';
      } else if (overtime > 40) {
        status = 'إرهاق محتمل';
        aiSuggestion = 'ساعات إضافية مرتفعة، يرجى المراقبة.';
        trend = 'down';
      }

      return {
        id: emp.id,
        employeeName: emp.name,
        department: emp.department,
        stressScore: stress,
        overtimeHours: overtime,
        performanceTrend: trend,
        status: status,
        aiSuggestion: aiSuggestion,
        originalEmp: emp
      };
    }).filter(emp => emp.stressScore > 0 || emp.overtimeHours > 0); // Only show those with some data

    return list.filter(emp => {
      const matchesSearch = emp.employeeName.includes(searchTerm) || emp.department.includes(searchTerm);
      const matchesStatus = filters.status === 'الكل' || emp.status === filters.status;
      return matchesSearch && matchesStatus;
    });
  }, [employees, searchTerm, filters]);

  const handleExport = () => {
    const exportData = wellnessList.map(emp => ({
      'معرف الموظف': emp.id,
      'اسم الموظف': emp.employeeName,
      'القسم': emp.department,
      'مؤشر الإجهاد': emp.stressScore,
      'ساعات إضافية (شهرياً)': emp.overtimeHours,
      'الحالة': emp.status,
      'تغير الأداء': emp.performanceTrend === 'down' ? 'انخفاض ملحوظ' : emp.performanceTrend === 'up' ? 'تحسن' : 'مستقر',
      'اقتراح الذكاء الاصطناعي': emp.aiSuggestion
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "الصحة المهنية");
    XLSX.writeFile(wb, "wellness_export.xlsx");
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
          const empId = row['معرف الموظف'];
          if (empId) {
            const emp = employees.find(e => e.id === empId);
            if (emp) {
              updateEmployee(empId, {
                stressScore: parseInt(row['مؤشر الإجهاد']) || emp.stressScore || 0,
                overtimeMonthly: parseInt(row['ساعات إضافية (شهرياً)']) || emp.overtimeMonthly || 0
              });
            }
          }
        });

        if (fileInputRef.current) fileInputRef.current.value = '';
        alert("تم استيراد وتحديث بيانات الصحة المهنية بنجاح.");
      } catch (error) {
        console.error("Error importing file:", error);
        alert("حدث خطأ أثناء استيراد الملف. يرجى التأكد من صيغة الملف.");
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleSaveEdit = () => {
    if (editingWellnessId && editingData) {
      updateEmployee(editingWellnessId, {
        stressScore: editingData.stressScore,
        overtimeMonthly: editingData.overtimeHours,
        overtimeYearly: editingData.overtimeHours * 12
      });
      setEditingWellnessId(null);
    }
  };

  const openEditModal = (employee: any) => {
    setEditingWellnessId(employee.id);
    setEditingData({
      stressScore: employee.stressScore,
      overtimeHours: employee.overtimeHours
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-red-600 dark:text-red-400';
    if (score >= 60) return 'text-amber-600 dark:text-amber-400';
    return 'text-emerald-600 dark:text-emerald-400';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-red-500';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500" dir="rtl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <HeartPulse className="h-8 w-8 text-teal-600 dark:text-teal-400" />
            الصحة المهنية والإجهاد
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            تحديد الموظفين المعرضين للإجهاد قبل الانهيار بناءً على ضغط العمل وساعات العمل الإضافية.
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
          <Button variant="outline" className="dark:border-slate-700 dark:text-slate-300">
            <Activity className="h-4 w-4 ml-2" />
            تقرير شامل
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden mb-6">
        <div className="p-4 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
          <div className="relative w-full sm:w-72">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="بحث عن موظف أو قسم..." 
              className="pr-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" onClick={() => setIsFilterModalOpen(true)} className="w-full sm:w-auto dark:border-slate-700 dark:text-slate-300">
            <Filter className="h-4 w-4 ml-2" />
            تصفية
          </Button>
          <Button onClick={() => setIsAddModalOpen(true)} className="w-full sm:w-auto bg-teal-600 hover:bg-teal-700 text-white dark:text-white">
            <Activity className="h-4 w-4 ml-2" />
            إضافة بيانات صحية
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {wellnessList.map((employee) => (
          <div key={employee.id} className={cn(
            "bg-white dark:bg-slate-900 rounded-2xl border shadow-sm p-6 transition-all relative group",
            employee.stressScore >= 80 ? "border-red-200 dark:border-red-900/50 ring-1 ring-red-500/20" : "border-slate-200 dark:border-slate-800"
          )}>
            <div className="absolute top-4 left-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="ghost" size="sm" onClick={() => openEditModal(employee)} className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-500/10">
                <Edit className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{employee.employeeName}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{employee.department}</p>
              </div>
              <div className="text-center mr-10">
                <span className={cn("text-2xl font-black", getScoreColor(employee.stressScore))}>
                  {employee.stressScore}%
                </span>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">مؤشر الإجهاد</p>
              </div>
            </div>

            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 mb-6 overflow-hidden">
              <div 
                className={cn("h-2 rounded-full transition-all duration-500", getScoreBg(employee.stressScore))} 
                style={{ width: `${employee.stressScore}%` }}
              ></div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700/50">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 mb-1">
                  <Clock className="h-4 w-4" />
                  <span className="text-xs font-medium">ساعات إضافية</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{employee.overtimeHours} <span className="text-xs font-normal text-slate-500">ساعة/شهر</span></p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700/50">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 mb-1">
                  <TrendingDown className="h-4 w-4" />
                  <span className="text-xs font-medium">تغير الأداء</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  {employee.performanceTrend === 'down' ? 'انخفاض ملحوظ' : employee.performanceTrend === 'up' ? 'تحسن' : 'مستقر'}
                </p>
              </div>
            </div>

            <div className={cn(
              "p-4 rounded-xl border flex gap-3",
              employee.stressScore >= 80 ? "bg-red-50 dark:bg-red-500/10 border-red-100 dark:border-red-500/20" : 
              employee.stressScore >= 60 ? "bg-amber-50 dark:bg-amber-500/10 border-amber-100 dark:border-amber-500/20" : 
              "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20"
            )}>
              {employee.stressScore >= 80 ? (
                <BatteryWarning className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              ) : employee.stressScore >= 60 ? (
                <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              )}
              <div>
                <h4 className={cn(
                  "text-sm font-bold mb-1",
                  employee.stressScore >= 80 ? "text-red-900 dark:text-red-300" : 
                  employee.stressScore >= 60 ? "text-amber-900 dark:text-amber-300" : 
                  "text-emerald-900 dark:text-emerald-300"
                )}>
                  توصية النظام
                </h4>
                <p className={cn(
                  "text-sm leading-relaxed",
                  employee.stressScore >= 80 ? "text-red-700 dark:text-red-400" : 
                  employee.stressScore >= 60 ? "text-amber-700 dark:text-amber-400" : 
                  "text-emerald-700 dark:text-emerald-400"
                )}>
                  {employee.aiSuggestion}
                </p>
              </div>
            </div>
            
            {employee.stressScore >= 80 && (
              <div className="mt-4 flex gap-2">
                <Button size="sm" className="w-full bg-red-600 hover:bg-red-700 text-white">
                  <Coffee className="h-4 w-4 ml-2" />
                  منح إجازة
                </Button>
                <Button size="sm" variant="outline" className="w-full border-red-200 text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20">
                  تخفيف المهام
                </Button>
              </div>
            )}
          </div>
        ))}
        {wellnessList.length === 0 && (
          <div className="col-span-full text-center py-12 text-slate-500">
            لا توجد بيانات صحة مهنية لعرضها
          </div>
        )}
      </div>

      {/* Filter Modal */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Filter className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                تصفية الصحة المهنية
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
                  <option value="طبيعي">طبيعي</option>
                  <option value="متوسط">متوسط</option>
                  <option value="إرهاق محتمل">إرهاق محتمل</option>
                  <option value="خطر الإجهاد">خطر الإجهاد</option>
                </select>
              </div>
              <div className="pt-4 flex gap-3">
                <Button onClick={() => setIsFilterModalOpen(false)} className="flex-1 bg-teal-600 hover:bg-teal-700 text-white rounded-xl">تطبيق الفلاتر</Button>
                <Button onClick={() => {
                  setFilters({ status: 'الكل' });
                  setIsFilterModalOpen(false);
                }} variant="outline" className="flex-1 rounded-xl">إعادة ضبط</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Wellness Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">إضافة بيانات الصحة المهنية</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الموظف</label>
                <select 
                  value={newWellnessData.employeeId}
                  onChange={(e) => setNewWellnessData({...newWellnessData, employeeId: e.target.value})}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="">اختر الموظف...</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name} ({emp.department})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">مؤشر الإجهاد (%)</label>
                  <Input 
                    type="number"
                    min="0" max="100"
                    value={newWellnessData.stressScore} 
                    onChange={(e) => setNewWellnessData({...newWellnessData, stressScore: parseInt(e.target.value) || 0})}
                    className="rounded-xl" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">ساعات إضافية (شهرياً)</label>
                  <Input 
                    type="number"
                    min="0"
                    value={newWellnessData.overtimeHours} 
                    onChange={(e) => setNewWellnessData({...newWellnessData, overtimeHours: parseInt(e.target.value) || 0})}
                    className="rounded-xl" 
                  />
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <Button 
                  onClick={() => {
                    if (newWellnessData.employeeId) {
                      updateEmployee(newWellnessData.employeeId, {
                        stressScore: newWellnessData.stressScore,
                        overtimeMonthly: newWellnessData.overtimeHours,
                        overtimeYearly: newWellnessData.overtimeHours * 12
                      });
                      setIsAddModalOpen(false);
                      setNewWellnessData({ employeeId: '', stressScore: 0, overtimeHours: 0 });
                    }
                  }} 
                  className="flex-1 bg-teal-600 hover:bg-teal-700 text-white rounded-xl"
                  disabled={!newWellnessData.employeeId}
                >
                  إضافة البيانات
                </Button>
                <Button onClick={() => setIsAddModalOpen(false)} variant="outline" className="flex-1 rounded-xl">إلغاء</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingWellnessId && editingData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">تعديل بيانات الصحة المهنية</h3>
              <button onClick={() => setEditingWellnessId(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">مؤشر الإجهاد (%)</label>
                  <Input 
                    type="number"
                    min="0" max="100"
                    value={editingData.stressScore} 
                    onChange={(e) => setEditingData({...editingData, stressScore: parseInt(e.target.value) || 0})}
                    className="rounded-xl" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">ساعات إضافية (شهرياً)</label>
                  <Input 
                    type="number"
                    min="0"
                    value={editingData.overtimeHours} 
                    onChange={(e) => setEditingData({...editingData, overtimeHours: parseInt(e.target.value) || 0})}
                    className="rounded-xl" 
                  />
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <Button onClick={handleSaveEdit} className="flex-1 bg-teal-600 hover:bg-teal-700 text-white rounded-xl">حفظ التعديلات</Button>
                <Button onClick={() => setEditingWellnessId(null)} variant="outline" className="flex-1 rounded-xl">إلغاء</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
