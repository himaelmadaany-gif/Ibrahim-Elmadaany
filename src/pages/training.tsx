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
import { Search, Plus, GraduationCap, Users, Calendar, X, Edit, Trash2, AlertTriangle, Download, Upload, Filter, XCircle } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import * as XLSX from 'xlsx';

export function Training() {
  const { courses, addCourse, updateCourse, deleteCourse, hasPermission } = useAppContext();
  const canAddTraining = hasPermission('training', 'add');
  const canEditTraining = hasPermission('training', 'edit');
  const canDeleteTraining = hasPermission('training', 'delete');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any>(null);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState({ status: 'الكل' });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newCourse, setNewCourse] = useState({
    title: '', instructor: '', startDate: '', endDate: '', status: 'مفتوح للتسجيل' as any, maxCapacity: 20
  });

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    addCourse({ ...newCourse, enrolled: 0 });
    setIsAddModalOpen(false);
    setNewCourse({ title: '', instructor: '', startDate: '', endDate: '', status: 'مفتوح للتسجيل', maxCapacity: 20 });
  };

  const handleEditCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCourse) {
      updateCourse(editingCourse.id, editingCourse);
      setIsEditModalOpen(false);
      setEditingCourse(null);
    }
  };

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<string | null>(null);

  const handleDeleteCourse = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCourseToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (courseToDelete) {
      deleteCourse(courseToDelete);
      setIsDeleteModalOpen(false);
      setCourseToDelete(null);
    }
  };

  const handleExport = () => {
    const exportData = courses.map(course => ({
      'معرف الدورة': course.id,
      'اسم الدورة': course.title,
      'المدرب': course.instructor,
      'تاريخ البدء': course.startDate,
      'تاريخ الانتهاء': course.endDate,
      'المسجلين': course.enrolled,
      'السعة القصوى': course.maxCapacity,
      'الحالة': course.status
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "الدورات التدريبية");
    XLSX.writeFile(wb, "training_courses.xlsx");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const bstr = evt.target?.result;
          const wb = XLSX.read(bstr, { type: 'binary' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const data = XLSX.utils.sheet_to_json(ws);
          
          data.forEach((row: any) => {
            const courseData = {
              title: row['اسم الدورة'] || '',
              instructor: row['المدرب'] || '',
              startDate: row['تاريخ البدء'] || '',
              endDate: row['تاريخ الانتهاء'] || '',
              enrolled: parseInt(row['المسجلين']) || 0,
              maxCapacity: parseInt(row['السعة القصوى']) || 20,
              status: row['الحالة'] || 'مفتوح للتسجيل'
            };
            addCourse(courseData);
          });
          alert('تم استيراد الدورات بنجاح');
        } catch (error) {
          console.error("Error importing courses:", error);
          alert('حدث خطأ أثناء استيراد الملف');
        }
      };
      reader.readAsBinaryString(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const filteredCourses = useMemo(() => {
    return courses.filter(course => {
      const matchesSearch = course.title.includes(searchTerm) || course.instructor.includes(searchTerm);
      const matchesStatus = filters.status === 'الكل' || course.status === filters.status;
      return matchesSearch && matchesStatus;
    });
  }, [courses, searchTerm, filters]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">التدريب والتطوير</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 font-medium">إدارة الدورات التدريبية وتطوير مهارات الموظفين.</p>
        </div>
        <div className="flex items-center gap-2">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImport} 
            accept=".xlsx, .xls" 
            className="hidden" 
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="rounded-xl border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800">
            <Upload className="h-4 w-4 ml-2" />
            استيراد
          </Button>
          <Button variant="outline" onClick={handleExport} className="rounded-xl border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800">
            <Download className="h-4 w-4 ml-2" />
            تصدير
          </Button>
          {canAddTraining && (
            <Button onClick={() => setIsAddModalOpen(true)} className="bg-violet-600 hover:bg-violet-700 text-white group rounded-xl shadow-lg shadow-violet-500/20">
              <Plus className="h-4 w-4 ml-2 transition-transform duration-300 group-hover:rotate-90 group-hover:scale-125" />
              إضافة دورة
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-md transition-all duration-300 rounded-2xl overflow-hidden">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 rounded-xl">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">إجمالي الدورات</p>
              <h3 className="text-3xl font-extrabold text-zinc-900 dark:text-white mt-1">{courses.length}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-md transition-all duration-300 rounded-2xl overflow-hidden">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">المتدربين الحاليين</p>
              <h3 className="text-3xl font-extrabold text-zinc-900 dark:text-white mt-1">
                {courses.filter(c => c.status !== 'مكتمل').reduce((acc, c) => acc + c.enrolled, 0)}
              </h3>
            </div>
          </CardContent>
        </Card>
        <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-md transition-all duration-300 rounded-2xl overflow-hidden">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-xl">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">دورات قادمة</p>
              <h3 className="text-3xl font-extrabold text-zinc-900 dark:text-white mt-1">
                {courses.filter(c => c.status === 'قادم' || c.status === 'مفتوح للتسجيل').length}
              </h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="border-b border-zinc-50 dark:border-zinc-800 pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-bold text-zinc-800 dark:text-white flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-violet-600 dark:text-violet-400" /> قائمة الدورات
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="icon"
                onClick={() => setIsFilterModalOpen(true)}
                className={cn(
                  "rounded-xl border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800",
                  filters.status !== 'الكل' && "border-violet-500 text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-900/20"
                )}
              >
                <Filter className="h-4 w-4" />
              </Button>
              <div className="relative w-64 group/search">
                <Search className="absolute right-3 top-2.5 h-4 w-4 text-zinc-400 dark:text-zinc-500 transition-colors duration-300 group-focus-within/search:text-violet-600 dark:group-focus-within/search:text-violet-400" />
                <Input 
                  placeholder="البحث باسم الدورة أو المدرب..." 
                  className="pr-9 bg-zinc-50 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-700 transition-all duration-300 focus:bg-white dark:focus:bg-zinc-800 focus:ring-2 focus:ring-violet-500/20 dark:text-white rounded-xl" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 border-zinc-200 dark:border-zinc-800">
                <TableHead className="text-right dark:text-zinc-400">الدورة</TableHead>
                <TableHead className="text-right dark:text-zinc-400">المدرب</TableHead>
                <TableHead className="text-right dark:text-zinc-400">التاريخ</TableHead>
                <TableHead className="text-right dark:text-zinc-400">المسجلين</TableHead>
                <TableHead className="text-right dark:text-zinc-400">الحالة</TableHead>
                <TableHead className="text-right w-[100px] dark:text-zinc-400">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCourses.map((course) => (
                <TableRow key={course.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors border-zinc-200 dark:border-zinc-800">
                  <TableCell>
                    <div className="font-bold text-zinc-900 dark:text-white">{course.title}</div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">{course.id}</div>
                  </TableCell>
                  <TableCell className="text-zinc-600 dark:text-zinc-400 font-medium">{course.instructor}</TableCell>
                  <TableCell className="text-zinc-600 dark:text-zinc-400 text-sm font-bold">
                    {course.startDate} <br/><span className="text-[10px] text-zinc-400 dark:text-zinc-500">إلى {course.endDate}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-1.5 max-w-[80px] overflow-hidden">
                        <div 
                          className="bg-violet-600 h-full transition-all duration-500" 
                          style={{ width: `${(course.enrolled / course.maxCapacity) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-xs font-bold text-zinc-600 dark:text-zinc-400">{course.enrolled}/{course.maxCapacity}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      course.status === 'مكتمل' ? 'secondary' : 
                      course.status === 'مفتوح للتسجيل' ? 'success' : 'default'
                    } className={
                      course.status === 'مكتمل' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-400 border-none rounded-full font-bold' : 
                      course.status === 'مفتوح للتسجيل' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400 border-none rounded-full font-bold' :
                      'bg-violet-100 dark:bg-violet-900/30 text-violet-800 dark:text-violet-400 border-none rounded-full font-bold'
                    }>
                      {course.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {(canEditTraining || canDeleteTraining) && (
                      <div className="flex items-center gap-2">
                        {canEditTraining && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-zinc-400 dark:text-zinc-500 hover:text-violet-600 dark:hover:text-violet-400 rounded-xl"
                            onClick={() => {
                              setEditingCourse(course);
                              setIsEditModalOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                        {canDeleteTraining && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-zinc-400 dark:text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl"
                            onClick={(e) => handleDeleteCourse(course.id, e)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {filteredCourses.length === 0 && (
                <TableRow className="border-zinc-200 dark:border-zinc-800">
                  <TableCell colSpan={6} className="text-center text-zinc-500 dark:text-zinc-400 py-12 font-medium">لا توجد دورات مطابقة للبحث</TableCell>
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
                تصفية الدورات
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
                  <option value="مفتوح للتسجيل">مفتوح للتسجيل</option>
                  <option value="قادم">قادم</option>
                  <option value="مكتمل">مكتمل</option>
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

      {/* Add Course Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">إضافة دورة جديدة</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsAddModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6">
              <form id="add-course-form" onSubmit={handleAddCourse} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">اسم الدورة</label>
                  <Input required value={newCourse.title} onChange={e => setNewCourse({...newCourse, title: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">المدرب</label>
                  <Input required value={newCourse.instructor} onChange={e => setNewCourse({...newCourse, instructor: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">تاريخ البدء</label>
                    <Input required type="date" value={newCourse.startDate} onChange={e => setNewCourse({...newCourse, startDate: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">تاريخ الانتهاء</label>
                    <Input required type="date" value={newCourse.endDate} onChange={e => setNewCourse({...newCourse, endDate: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">السعة القصوى</label>
                  <Input required type="number" value={newCourse.maxCapacity} onChange={e => setNewCourse({...newCourse, maxCapacity: parseInt(e.target.value)})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
              </form>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)} className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">إلغاء</Button>
              <Button type="submit" form="add-course-form" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20">حفظ الدورة</Button>
            </div>
          </div>
        </div>
      )}
      {/* Edit Course Modal */}
      {isEditModalOpen && editingCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">تعديل الدورة</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsEditModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6">
              <form id="edit-course-form" onSubmit={handleEditCourse} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">اسم الدورة</label>
                  <Input required value={editingCourse.title} onChange={e => setEditingCourse({...editingCourse, title: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">المدرب</label>
                  <Input required value={editingCourse.instructor} onChange={e => setEditingCourse({...editingCourse, instructor: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">تاريخ البدء</label>
                    <Input required type="date" value={editingCourse.startDate} onChange={e => setEditingCourse({...editingCourse, startDate: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">تاريخ الانتهاء</label>
                    <Input required type="date" value={editingCourse.endDate} onChange={e => setEditingCourse({...editingCourse, endDate: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الحالة</label>
                  <select 
                    className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                    value={editingCourse.status} 
                    onChange={e => setEditingCourse({...editingCourse, status: e.target.value})}
                  >
                    <option value="مفتوح للتسجيل" className="dark:bg-zinc-800">مفتوح للتسجيل</option>
                    <option value="قادم" className="dark:bg-zinc-800">قادم</option>
                    <option value="قيد التنفيذ" className="dark:bg-zinc-800">قيد التنفيذ</option>
                    <option value="مكتمل" className="dark:bg-zinc-800">مكتمل</option>
                  </select>
                </div>
              </form>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)} className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">إلغاء</Button>
              <Button type="submit" form="edit-course-form" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20">حفظ التعديلات</Button>
            </div>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-900/30 mb-5">
                <AlertTriangle className="h-7 w-7 text-rose-600 dark:text-rose-400" />
              </div>
              <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white mb-2">تأكيد حذف الدورة</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
                هل أنت متأكد من رغبتك في حذف هذه الدورة التدريبية؟ لا يمكن التراجع عن هذا الإجراء.
              </p>
            </div>
            <div className="p-5 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex flex-row-reverse gap-3">
              <Button 
                variant="destructive" 
                onClick={confirmDelete}
                className="flex-1 rounded-xl shadow-lg shadow-rose-500/20"
              >
                حذف الدورة
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setCourseToDelete(null);
                }}
                className="flex-1 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl"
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
