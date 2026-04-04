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
import { Search, Plus, TrendingUp, Award, Target, X, AlertCircle, Edit, Trash2, AlertTriangle, Upload, Download, Filter, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppContext } from '@/context/AppContext';
import * as XLSX from 'xlsx';

export function Performance() {
  const { employees, performanceReviews, addReview, updateReview, deleteReview, attendance, hasPermission, currentUser } = useAppContext();
  const canAddPerformance = hasPermission('performance', 'add');
  const canEditPerformance = hasPermission('performance', 'edit');
  const canDeletePerformance = hasPermission('performance', 'delete');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<any>(null);
  
  // Find the employee record for the current user
  const currentEmployee = React.useMemo(() => {
    if (!currentUser) return null;
    return employees.find(e => e.email === currentUser.email);
  }, [currentUser, employees]);

  const [newReview, setNewReview] = useState({
    employeeId: currentEmployee ? currentEmployee.id : '',
    year: new Date().getFullYear().toString(),
    quarter: 'Q1',
    rating: 'جيد',
    score: 80,
    comments: ''
  });

  // Reset employeeId when modal opens if user is an employee
  React.useEffect(() => {
    if (isAddModalOpen && currentEmployee && currentUser?.role === 'Employee') {
      setNewReview(prev => ({ ...prev, employeeId: currentEmployee.id }));
    }
  }, [isAddModalOpen, currentEmployee, currentUser]);

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.employeeId) {
      alert('الرجاء اختيار الموظف');
      return;
    }
    addReview(newReview as any);
    setIsAddModalOpen(false);
    setNewReview({
      employeeId: '',
      year: new Date().getFullYear().toString(),
      quarter: 'Q1',
      rating: 'جيد',
      score: 80,
      comments: ''
    });
  };

  const handleEditReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingReview) {
      updateReview(editingReview.id, editingReview);
      setIsEditModalOpen(false);
      setEditingReview(null);
    }
  };

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState<string | null>(null);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    rating: 'الكل',
    quarter: 'الكل'
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDeleteReview = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setReviewToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (reviewToDelete) {
      deleteReview(reviewToDelete);
      setIsDeleteModalOpen(false);
      setReviewToDelete(null);
    }
  };

  const getEmployeeAttendanceStats = (employeeId: string) => {
    if (!employeeId) return null;
    const records = attendance.filter(r => r.employeeId === employeeId);
    if (records.length === 0) return null;
    
    const present = records.filter(r => r.status === 'حاضر').length;
    const absent = records.filter(r => r.status === 'غائب').length;
    const late = records.filter(r => r.status === 'متأخر').length;
    
    return { present, absent, late, total: records.length };
  };

  const selectedEmployeeStats = getEmployeeAttendanceStats(newReview.employeeId);

  const filteredReviews = useMemo(() => {
    return performanceReviews.filter(review => {
      // If user is an employee, only show their own records
      if (currentUser?.role === 'Employee' && currentEmployee && review.employeeId !== currentEmployee.id) {
        return false;
      }
      const emp = employees.find(e => e.id === review.employeeId);
      const matchesSearch = emp && (emp.name.includes(searchTerm) || emp.id.includes(searchTerm));
      const matchesRating = filters.rating === 'الكل' || review.rating === filters.rating;
      const matchesQuarter = filters.quarter === 'الكل' || review.quarter === filters.quarter;
      return matchesSearch && matchesRating && matchesQuarter;
    });
  }, [performanceReviews, employees, searchTerm, filters, currentUser, currentEmployee]);

  const handleExport = () => {
    const exportData = filteredReviews.map(review => {
      const emp = employees.find(e => e.id === review.employeeId);
      return {
        'معرف الموظف': review.employeeId,
        'اسم الموظف': emp ? emp.name : 'غير معروف',
        'السنة': review.year,
        'الربع': review.quarter,
        'التقييم': review.rating,
        'الدرجة': review.score,
        'ملاحظات': review.comments || ''
      };
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "تقييمات الأداء");
    XLSX.writeFile(wb, `performance_reviews_export_${new Date().toISOString().split('T')[0]}.xlsx`);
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
          const year = row['السنة']?.toString();
          const quarter = row['الربع'];
          
          if (empId && year && quarter) {
            const emp = employees.find(e => e.id === empId);
            if (emp) {
              addReview({
                employeeId: empId,
                year: year,
                quarter: quarter,
                rating: row['التقييم'] || 'جيد',
                score: Number(row['الدرجة']) || 80,
                comments: row['ملاحظات'] || ''
              } as any);
              importedCount++;
            }
          }
        });

        if (fileInputRef.current) fileInputRef.current.value = '';
        alert(`تم استيراد ${importedCount} تقييم أداء بنجاح.`);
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
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">إدارة الأداء</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">تقييم أداء الموظفين ومتابعة الأهداف.</p>
        </div>
        <div className="flex items-center gap-2">
          <input 
            type="file" 
            accept=".xlsx, .xls" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleImport}
          />
          {canAddPerformance && (
            <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="dark:border-zinc-700 dark:text-zinc-300">
              <Upload className="h-4 w-4 ml-2" />
              استيراد
            </Button>
          )}
          <Button variant="outline" onClick={handleExport} className="dark:border-zinc-700 dark:text-zinc-300">
            <Download className="h-4 w-4 ml-2" />
            تصدير
          </Button>
          {canAddPerformance && (
            <Button onClick={() => setIsAddModalOpen(true)} className="bg-violet-600 hover:bg-violet-700 text-white group rounded-xl shadow-lg shadow-violet-500/20">
              <Plus className="h-4 w-4 ml-2 transition-transform duration-300 group-hover:rotate-90 group-hover:scale-125" />
              إضافة تقييم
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-md transition-all duration-300 rounded-2xl overflow-hidden">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 rounded-2xl">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">متوسط الأداء العام</p>
              <h3 className="text-2xl font-black text-zinc-900 dark:text-white mt-1">
                {performanceReviews.length > 0 
                  ? Math.round(performanceReviews.reduce((acc, rev) => acc + rev.score, 0) / performanceReviews.length) 
                  : 0}%
              </h3>
            </div>
          </CardContent>
        </Card>
        <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-md transition-all duration-300 rounded-2xl overflow-hidden">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">تقييمات "ممتاز"</p>
              <h3 className="text-2xl font-black text-zinc-900 dark:text-white mt-1">
                {performanceReviews.filter(r => r.rating === 'ممتاز').length}
              </h3>
            </div>
          </CardContent>
        </Card>
        <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-md transition-all duration-300 rounded-2xl overflow-hidden">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-2xl">
              <Target className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">إجمالي التقييمات</p>
              <h3 className="text-2xl font-black text-zinc-900 dark:text-white mt-1">{performanceReviews.length}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="border-b border-zinc-50 dark:border-zinc-800 pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-bold text-zinc-800 dark:text-white">سجل التقييمات</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 border-zinc-200 dark:border-zinc-800">
                <TableHead className="text-right dark:text-zinc-400">الموظف</TableHead>
                <TableHead className="text-right dark:text-zinc-400">الفترة</TableHead>
                <TableHead className="text-right dark:text-zinc-400">التقييم</TableHead>
                <TableHead className="text-right dark:text-zinc-400">الدرجة</TableHead>
                <TableHead className="text-right dark:text-zinc-400">ملاحظات</TableHead>
                <TableHead className="text-right w-[100px] dark:text-zinc-400">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReviews.map((review) => {
                const emp = employees.find(e => e.id === review.employeeId);
                return (
                  <TableRow key={review.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors border-zinc-200 dark:border-zinc-800">
                    <TableCell>
                      <div className="font-bold text-zinc-900 dark:text-white">{emp?.name || 'غير معروف'}</div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">{emp?.role}</div>
                    </TableCell>
                    <TableCell className="text-zinc-600 dark:text-zinc-400 font-medium">{review.year} - {review.quarter}</TableCell>
                    <TableCell>
                      <Badge variant={
                        review.rating === 'ممتاز' ? 'success' : 
                        review.rating === 'جيد جداً' ? 'default' :
                        review.rating === 'جيد' ? 'secondary' : 'destructive'
                      } className={cn(
                        "rounded-full px-3 py-1 font-bold border-none",
                        review.rating === 'ممتاز' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400' : 
                        review.rating === 'جيد جداً' ? 'bg-violet-100 dark:bg-violet-900/30 text-violet-800 dark:text-violet-400' :
                        review.rating === 'جيد' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-400' :
                        'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-400'
                      )}>
                        {review.rating}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2 max-w-[80px]">
                          <div 
                            className={cn(
                              "h-2 rounded-full",
                              review.score >= 90 ? "bg-emerald-500" :
                              review.score >= 80 ? "bg-violet-500" :
                              review.score >= 70 ? "bg-amber-500" : "bg-rose-500"
                            )} 
                            style={{ width: `${review.score}%` }}
                          ></div>
                        </div>
                        <span className="text-xs font-bold text-zinc-600 dark:text-zinc-400 font-mono">{review.score}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-zinc-600 dark:text-zinc-400 max-w-[200px] truncate font-medium" title={review.comments}>
                      {review.comments}
                    </TableCell>
                    <TableCell>
                      {(canEditPerformance || canDeletePerformance) && (
                        <div className="flex items-center gap-2">
                          {canEditPerformance && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-zinc-400 dark:text-zinc-500 hover:text-violet-600 dark:hover:text-violet-400 rounded-xl"
                              onClick={() => {
                                setEditingReview(review);
                                setIsEditModalOpen(true);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          )}
                          {canDeletePerformance && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-zinc-400 dark:text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl"
                              onClick={(e) => handleDeleteReview(review.id, e)}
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
              {filteredReviews.length === 0 && (
                <TableRow className="border-zinc-200 dark:border-zinc-800">
                  <TableCell colSpan={6} className="text-center text-zinc-500 dark:text-zinc-400 py-8 font-medium">لا توجد تقييمات مطابقة للبحث</TableCell>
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
                تصفية التقييمات
              </h3>
              <button onClick={() => setIsFilterModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">التقييم</label>
                <select 
                  value={filters.rating}
                  onChange={(e) => setFilters({...filters, rating: e.target.value})}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-violet-500 outline-none"
                >
                  <option value="الكل">الكل</option>
                  <option value="ممتاز">ممتاز</option>
                  <option value="جيد جداً">جيد جداً</option>
                  <option value="جيد">جيد</option>
                  <option value="مقبول">مقبول</option>
                  <option value="ضعيف">ضعيف</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">الربع</label>
                <select 
                  value={filters.quarter}
                  onChange={(e) => setFilters({...filters, quarter: e.target.value})}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-violet-500 outline-none"
                >
                  <option value="الكل">الكل</option>
                  <option value="Q1">Q1</option>
                  <option value="Q2">Q2</option>
                  <option value="Q3">Q3</option>
                  <option value="Q4">Q4</option>
                </select>
              </div>
              <div className="pt-4 flex gap-3">
                <Button onClick={() => setIsFilterModalOpen(false)} className="flex-1 bg-violet-600 hover:bg-violet-700 text-white rounded-xl">تطبيق الفلاتر</Button>
                <Button onClick={() => {
                  setFilters({ rating: 'الكل', quarter: 'الكل' });
                  setIsFilterModalOpen(false);
                }} variant="outline" className="flex-1 rounded-xl">إعادة ضبط</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Review Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">إضافة تقييم جديد</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsAddModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form id="add-review-form" onSubmit={handleAddReview} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الموظف</label>
                  <select 
                    required 
                    disabled={currentUser?.role === 'Employee'}
                    className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white disabled:opacity-50" 
                    value={newReview.employeeId} 
                    onChange={e => setNewReview({...newReview, employeeId: e.target.value})}
                  >
                    <option value="" className="dark:bg-zinc-800">اختر الموظف...</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id} className="dark:bg-zinc-800">{emp.name} - {emp.department}</option>
                    ))}
                  </select>
                </div>
                
                {selectedEmployeeStats && (
                  <div className="bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-4 flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-zinc-700 dark:text-zinc-300">
                      <AlertCircle className="h-4 w-4 text-violet-500 dark:text-violet-400" />
                      ملخص الحضور والغياب (يؤثر على التقييم)
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
                      <div className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 p-2 rounded-xl">حاضر: {selectedEmployeeStats.present}</div>
                      <div className="bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 p-2 rounded-xl">غائب: {selectedEmployeeStats.absent}</div>
                      <div className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 p-2 rounded-xl">متأخر: {selectedEmployeeStats.late}</div>
                    </div>
                    {selectedEmployeeStats.absent > 2 && (
                      <p className="text-xs text-rose-600 dark:text-rose-400 mt-1 font-medium">تنبيه: تجاوز الموظف الحد المسموح للغياب، يرجى أخذ ذلك في الاعتبار عند التقييم.</p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">السنة</label>
                    <Input required value={newReview.year} onChange={e => setNewReview({...newReview, year: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الربع</label>
                    <select 
                      required 
                      className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                      value={newReview.quarter} 
                      onChange={e => setNewReview({...newReview, quarter: e.target.value})}
                    >
                      <option value="Q1" className="dark:bg-zinc-800">الربع الأول (Q1)</option>
                      <option value="Q2" className="dark:bg-zinc-800">الربع الثاني (Q2)</option>
                      <option value="Q3" className="dark:bg-zinc-800">الربع الثالث (Q3)</option>
                      <option value="Q4" className="dark:bg-zinc-800">الربع الرابع (Q4)</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">التقييم</label>
                    <select 
                      required 
                      className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                      value={newReview.rating} 
                      onChange={e => setNewReview({...newReview, rating: e.target.value})}
                    >
                      <option value="ممتاز" className="dark:bg-zinc-800">ممتاز</option>
                      <option value="جيد جداً" className="dark:bg-zinc-800">جيد جداً</option>
                      <option value="جيد" className="dark:bg-zinc-800">جيد</option>
                      <option value="يحتاج تحسين" className="dark:bg-zinc-800">يحتاج تحسين</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الدرجة (من 100)</label>
                    <Input required type="number" min="0" max="100" value={newReview.score} onChange={e => setNewReview({...newReview, score: Number(e.target.value)})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">ملاحظات</label>
                  <textarea 
                    required 
                    className="flex min-h-[100px] w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                    value={newReview.comments} 
                    onChange={e => setNewReview({...newReview, comments: e.target.value})}
                    placeholder="أضف ملاحظات التقييم هنا..."
                  ></textarea>
                </div>
              </form>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)} className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">إلغاء</Button>
              <Button type="submit" form="add-review-form" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20">حفظ التقييم</Button>
            </div>
          </div>
        </div>
      )}
      {/* Edit Review Modal */}
      {isEditModalOpen && editingReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">تعديل التقييم</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsEditModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form id="edit-review-form" onSubmit={handleEditReview} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الموظف</label>
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm font-bold dark:text-white">
                    {employees.find(e => e.id === editingReview.employeeId)?.name}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">السنة</label>
                    <Input required value={editingReview.year} onChange={e => setEditingReview({...editingReview, year: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الربع</label>
                    <select 
                      required 
                      className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                      value={editingReview.quarter} 
                      onChange={e => setEditingReview({...editingReview, quarter: e.target.value})}
                    >
                      <option value="Q1" className="dark:bg-zinc-800">الربع الأول (Q1)</option>
                      <option value="Q2" className="dark:bg-zinc-800">الربع الثاني (Q2)</option>
                      <option value="Q3" className="dark:bg-zinc-800">الربع الثالث (Q3)</option>
                      <option value="Q4" className="dark:bg-zinc-800">الربع الرابع (Q4)</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">التقييم</label>
                    <select 
                      required 
                      className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                      value={editingReview.rating} 
                      onChange={e => setEditingReview({...editingReview, rating: e.target.value})}
                    >
                      <option value="ممتاز" className="dark:bg-zinc-800">ممتاز</option>
                      <option value="جيد جداً" className="dark:bg-zinc-800">جيد جداً</option>
                      <option value="جيد" className="dark:bg-zinc-800">جيد</option>
                      <option value="يحتاج تحسين" className="dark:bg-zinc-800">يحتاج تحسين</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الدرجة (من 100)</label>
                    <Input required type="number" min="0" max="100" value={editingReview.score} onChange={e => setEditingReview({...editingReview, score: Number(e.target.value)})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">ملاحظات</label>
                  <textarea 
                    required 
                    className="flex min-h-[100px] w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                    value={editingReview.comments} 
                    onChange={e => setEditingReview({...editingReview, comments: e.target.value})}
                    placeholder="أضف ملاحظات التقييم هنا..."
                  ></textarea>
                </div>
              </form>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)} className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">إلغاء</Button>
              <Button type="submit" form="edit-review-form" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20">حفظ التعديلات</Button>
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
                هل أنت متأكد من رغبتك في حذف هذا التقييم؟ لا يمكن التراجع عن هذا الإجراء.
              </p>
            </div>
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex flex-row-reverse gap-2">
              <Button 
                variant="destructive" 
                onClick={confirmDelete}
                className="flex-1"
              >
                حذف التقييم
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setReviewToDelete(null);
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
