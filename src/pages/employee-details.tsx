import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  ArrowRight, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Briefcase, 
  Award, 
  Clock,
  User,
  Building,
  GraduationCap,
  Globe,
  CreditCard,
  DollarSign,
  FileText,
  Package,
  X,
  ListChecks,
  CheckCircle2,
  Circle,
  Activity,
  AlertTriangle,
  HeartPulse
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppContext } from '@/context/AppContext';

export function EmployeeDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { employees, performanceReviews, leaveBalances, updateEmployee, onboardingTasks, updateOnboardingTask, hasPermission } = useAppContext();

  const canEditEmployees = hasPermission('employees', 'edit');
  const canEditOnboarding = hasPermission('onboarding', 'edit');

  const [isAddCustodyModalOpen, setIsAddCustodyModalOpen] = useState(false);
  const [newCustody, setNewCustody] = useState({ type: '', description: '', dateAssigned: new Date().toISOString().split('T')[0] });

  const employee = employees.find(emp => emp.id === id);
  const employeeReviews = performanceReviews.filter(rev => rev.employeeId === id);
  const employeeLeaveBalance = leaveBalances.find(bal => bal.employeeId === id) || { annual: 0, sick: 0, unpaid: 0 };
  const employeeOnboardingTasks = onboardingTasks.filter(t => t.employeeId === id);

  const toggleTaskStatus = (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'مكتمل' ? 'قيد الانتظار' : 'مكتمل';
    updateOnboardingTask(taskId, { status: newStatus });
  };

  const handleAddCustody = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employee) return;

    const custodyItem = {
      id: `CUST-${Date.now()}`,
      type: newCustody.type,
      description: newCustody.description,
      dateAssigned: newCustody.dateAssigned,
      status: 'active' as const
    };

    const updatedCustody = [...(employee.custody || []), custodyItem];
    updateEmployee(employee.id, { custody: updatedCustody });
    
    setNewCustody({ type: '', description: '', dateAssigned: new Date().toISOString().split('T')[0] });
    setIsAddCustodyModalOpen(false);
  };

  if (!employee) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4" dir="rtl">
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">الموظف غير موجود</h2>
        <Button onClick={() => navigate('/employees')} variant="outline" className="rounded-xl border-zinc-200 dark:border-zinc-800">العودة لدليل الموظفين</Button>
      </div>
    );
  }

  // Mock leaves for now
  const leaves = [
    { type: 'إجازة سنوية', startDate: '2023-08-01', endDate: '2023-08-14', days: 14, status: 'مكتملة' },
    { type: 'إجازة مرضية', startDate: '2023-11-10', endDate: '2023-11-11', days: 2, status: 'مكتملة' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500" dir="rtl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" className="rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 border-zinc-200 dark:border-zinc-800 group transition-all duration-300">
          <Link to="/employees" className="flex items-center justify-center w-full h-full">
            <ArrowRight className="h-5 w-5 text-zinc-600 dark:text-zinc-400 transition-transform group-hover:-translate-x-1" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">ملف الموظف</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">عرض التفاصيل والسجل الوظيفي</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm rounded-2xl overflow-hidden">
            <CardContent className="pt-8">
              <div className="flex flex-col items-center text-center">
                <div className="h-28 w-28 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 flex items-center justify-center text-4xl font-extrabold mb-6 shadow-inner ring-4 ring-violet-50 dark:ring-violet-900/10">
                  {employee.name.split(' ').map(n => n[0]).join('')}
                </div>
                <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-white">{employee.name}</h2>
                <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-4">{employee.role}</p>
                <Badge variant={
                  employee.status === 'نشط' ? 'success' : 
                  employee.status === 'في إجازة' ? 'warning' : 'destructive'
                } className={cn(
                  "mb-8 px-4 py-1.5 text-sm font-bold rounded-full border-none",
                  employee.status === 'نشط' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400' : 
                  employee.status === 'في إجازة' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400' :
                  'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-400'
                )}>
                  {employee.status}
                </Badge>
              </div>

              <div className="space-y-4 border-t border-zinc-100 dark:border-zinc-800 pt-6">
                <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                  <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800 rounded-xl text-zinc-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <span dir="ltr" className="text-right w-full font-medium">{employee.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                  <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800 rounded-xl text-zinc-400">
                    <Phone className="h-4 w-4" />
                  </div>
                  <span dir="ltr" className="text-right w-full font-medium">{employee.phone}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                  <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800 rounded-xl text-zinc-400">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <span className="font-medium">{employee.city || 'غير محدد'}، {employee.country || 'غير محدد'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                  <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800 rounded-xl text-zinc-400">
                    <Globe className="h-4 w-4" />
                  </div>
                  <span className="font-medium">{employee.nationality || 'غير محدد'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                  <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800 rounded-xl text-zinc-400">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <span className="font-medium">تاريخ الميلاد: {employee.dob || 'غير محدد'}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="border-b border-zinc-50 dark:border-zinc-800">
              <CardTitle className="text-lg font-bold text-zinc-900 dark:text-white">معلومات الوظيفة والراتب</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-2 font-medium">
                  <Briefcase className="h-4 w-4" /> الرقم الوظيفي
                </span>
                <span className="font-bold text-zinc-900 dark:text-white">{employee.id}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-2 font-medium">
                  <Building className="h-4 w-4" /> الإدارة
                </span>
                <span className="font-bold text-zinc-900 dark:text-white">{employee.department}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-2 font-medium">
                  <User className="h-4 w-4" /> المدير المباشر
                </span>
                <span className="font-bold text-zinc-900 dark:text-white">{employee.managerId || 'غير محدد'}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-2 font-medium">
                  <Calendar className="h-4 w-4" /> تاريخ الانضمام
                </span>
                <span className="font-bold text-zinc-900 dark:text-white">{employee.joinDate}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-2 font-medium">
                  <Clock className="h-4 w-4" /> نوع الدوام
                </span>
                <span className="font-bold text-zinc-900 dark:text-white">دوام كامل</span>
              </div>
              <div className="flex items-center justify-between text-sm border-t border-zinc-100 dark:border-zinc-800 pt-4 mt-4">
                <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-2 font-medium">
                  <DollarSign className="h-4 w-4" /> الراتب الأساسي
                </span>
                <span className="font-extrabold text-violet-600 dark:text-violet-400">{(employee.salary || 0).toLocaleString()} د.ل</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-2 font-medium">
                  <CreditCard className="h-4 w-4" /> الحساب البنكي
                </span>
                <span className="font-bold text-zinc-900 dark:text-white text-xs font-mono" dir="ltr">{employee.bankAccount || 'غير محدد'}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-2 font-medium">
                  <FileText className="h-4 w-4" /> نوع العقد
                </span>
                <span className="font-bold text-zinc-900 dark:text-white">{employee.contractType || 'غير محدد'}</span>
              </div>
              {employee.contractEndDate && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-2 font-medium">
                    <Calendar className="h-4 w-4" /> انتهاء العقد
                  </span>
                  <span className="font-bold text-zinc-900 dark:text-white">{employee.contractEndDate}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Onboarding Tasks */}
          {employeeOnboardingTasks.length > 0 && (
            <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-50 dark:border-zinc-800">
                <CardTitle className="text-lg font-bold flex items-center gap-2 text-zinc-900 dark:text-white">
                  <ListChecks className="h-5 w-5 text-violet-500" />
                  مهام التهيئة والإعداد
                </CardTitle>
                {canEditOnboarding && (
                  <Button variant="outline" size="sm" onClick={() => navigate('/onboarding')} className="rounded-xl border-zinc-200 dark:border-zinc-800">إدارة المهام</Button>
                )}
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {employeeOnboardingTasks.map(task => (
                    <div 
                      key={task.id} 
                      className={`flex items-start gap-3 p-3 rounded-xl border transition-colors ${
                        task.status === 'مكتمل' 
                          ? 'bg-emerald-50/50 border-emerald-100 dark:bg-emerald-900/10 dark:border-emerald-900/30' 
                          : 'bg-white border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800'
                      }`}
                    >
                      <button 
                        onClick={() => canEditOnboarding && toggleTaskStatus(task.id, task.status)}
                        disabled={!canEditOnboarding}
                        className={cn("mt-0.5 flex-shrink-0 transition-colors", canEditOnboarding ? "text-zinc-400 hover:text-emerald-600 cursor-pointer" : "text-zinc-400 cursor-not-allowed")}
                      >
                        {task.status === 'مكتمل' ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </button>
                      <div className="flex-1 min-w-0">
                        <h5 className={`font-medium text-sm ${task.status === 'مكتمل' ? 'text-zinc-500 line-through' : 'text-zinc-900 dark:text-white'}`}>
                          {task.title}
                        </h5>
                        {task.description && (
                          <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{task.description}</p>
                        )}
                        <div className="flex items-center gap-3 mt-2 text-[10px] text-zinc-500">
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {task.assignedTo}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {task.dueDate}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Employee Analysis */}
          <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-50 dark:border-zinc-800">
              <CardTitle className="text-lg font-bold flex items-center gap-2 text-zinc-900 dark:text-white">
                <Activity className="h-5 w-5 text-violet-500" />
                تحليل الموظف المتكامل
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-900/20 flex flex-col items-center justify-center transition-all hover:shadow-md">
                  <Clock className="h-6 w-6 text-blue-500 mb-2" />
                  <span className="text-sm text-blue-600 dark:text-blue-400 font-bold mb-1">إضافي شهري</span>
                  <span className="text-2xl font-extrabold text-blue-700 dark:text-blue-300">{employee.overtimeMonthly || 0}</span>
                  <span className="text-[10px] text-blue-500 mt-1 font-medium">ساعة</span>
                </div>
                <div className="p-4 bg-indigo-50 dark:bg-indigo-900/10 rounded-2xl border border-indigo-100 dark:border-indigo-900/20 flex flex-col items-center justify-center transition-all hover:shadow-md">
                  <Clock className="h-6 w-6 text-indigo-500 mb-2" />
                  <span className="text-sm text-indigo-600 dark:text-indigo-400 font-bold mb-1">إضافي سنوي</span>
                  <span className="text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">{employee.overtimeYearly || 0}</span>
                  <span className="text-[10px] text-indigo-500 mt-1 font-medium">ساعة</span>
                </div>
                <div className={cn("p-4 rounded-2xl border flex flex-col items-center justify-center transition-all hover:shadow-md", 
                  (employee.stressScore || 0) >= 80 ? "bg-red-50 dark:bg-red-900/10 border-red-100 dark:border-red-900/20" : 
                  (employee.stressScore || 0) >= 60 ? "bg-amber-50 dark:bg-amber-900/10 border-amber-100 dark:border-amber-900/20" : 
                  "bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900/20"
                )}>
                  <HeartPulse className={cn("h-6 w-6 mb-2", 
                    (employee.stressScore || 0) >= 80 ? "text-red-500" : 
                    (employee.stressScore || 0) >= 60 ? "text-amber-500" : 
                    "text-emerald-500"
                  )} />
                  <span className={cn("text-sm font-bold mb-1", 
                    (employee.stressScore || 0) >= 80 ? "text-red-600 dark:text-red-400" : 
                    (employee.stressScore || 0) >= 60 ? "text-amber-600 dark:text-amber-400" : 
                    "text-emerald-600 dark:text-emerald-400"
                  )}>مؤشر الإجهاد</span>
                  <span className={cn("text-2xl font-extrabold", 
                    (employee.stressScore || 0) >= 80 ? "text-red-700 dark:text-red-300" : 
                    (employee.stressScore || 0) >= 60 ? "text-amber-700 dark:text-amber-300" : 
                    "text-emerald-700 dark:text-emerald-300"
                  )}>{employee.stressScore || 0}%</span>
                </div>
                <div className={cn("p-4 rounded-2xl border flex flex-col items-center justify-center transition-all hover:shadow-md", 
                  (employee.violationsCount || 0) > 0 ? "bg-rose-50 dark:bg-rose-900/10 border-rose-100 dark:border-rose-900/20" : "bg-zinc-50 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-700"
                )}>
                  <AlertTriangle className={cn("h-6 w-6 mb-2", (employee.violationsCount || 0) > 0 ? "text-rose-500" : "text-zinc-400")} />
                  <span className={cn("text-sm font-bold mb-1", (employee.violationsCount || 0) > 0 ? "text-rose-600 dark:text-rose-400" : "text-zinc-600 dark:text-zinc-400")}>المخالفات</span>
                  <span className={cn("text-2xl font-extrabold", (employee.violationsCount || 0) > 0 ? "text-rose-700 dark:text-rose-300" : "text-zinc-700 dark:text-zinc-300")}>{employee.violationsCount || 0}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Performance History */}
          <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-50 dark:border-zinc-800">
              <CardTitle className="text-lg font-bold flex items-center gap-2 text-zinc-900 dark:text-white">
                <Award className="h-5 w-5 text-violet-500" />
                سجل الأداء
              </CardTitle>
              <Button variant="outline" size="sm" className="rounded-xl border-zinc-200 dark:border-zinc-800">عرض التقرير الكامل</Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 border-zinc-200 dark:border-zinc-800">
                    <TableHead className="text-right dark:text-zinc-400">السنة</TableHead>
                    <TableHead className="text-right dark:text-zinc-400">التقييم</TableHead>
                    <TableHead className="text-right dark:text-zinc-400">الدرجة</TableHead>
                    <TableHead className="text-right dark:text-zinc-400">ملاحظات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employeeReviews.length > 0 ? employeeReviews.map((perf, idx) => (
                    <TableRow key={idx} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors border-zinc-200 dark:border-zinc-800">
                      <TableCell className="font-bold text-zinc-900 dark:text-white">{perf.year} - {perf.quarter}</TableCell>
                      <TableCell>
                        <Badge variant={perf.rating === 'ممتاز' ? 'success' : 'default'} className={cn(
                          "rounded-full px-3 py-1 font-bold border-none",
                          perf.rating === 'ممتاز' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-400'
                        )}>
                          {perf.rating}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2.5 max-w-[80px] overflow-hidden">
                            <div className="bg-violet-500 h-full rounded-full" style={{ width: `${perf.score}%` }}></div>
                          </div>
                          <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400">{perf.score}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-zinc-600 dark:text-zinc-400 font-medium">{perf.comments}</TableCell>
                    </TableRow>
                  )) : (
                    <TableRow className="border-zinc-200 dark:border-zinc-800">
                      <TableCell colSpan={4} className="text-center text-zinc-500 dark:text-zinc-400 py-12">لا توجد تقييمات مسجلة</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Leave History */}
          <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-50 dark:border-zinc-800">
              <CardTitle className="text-lg font-bold flex items-center gap-2 text-zinc-900 dark:text-white">
                <Calendar className="h-5 w-5 text-violet-500" />
                أرصدة الإجازات
              </CardTitle>
              <Button variant="outline" size="sm" onClick={() => navigate('/leave')} className="rounded-xl border-zinc-200 dark:border-zinc-800">طلب إجازة</Button>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-6 bg-emerald-50 dark:bg-emerald-900/10 rounded-2xl border border-emerald-100 dark:border-emerald-900/20 flex flex-col items-center justify-center transition-all hover:shadow-md">
                  <span className="text-sm text-emerald-600 dark:text-emerald-400 font-bold mb-2">سنوية</span>
                  <span className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-300">{employeeLeaveBalance.annual}</span>
                  <span className="text-xs text-emerald-500 dark:text-emerald-500 mt-2 font-medium">يوم متبقي</span>
                </div>
                <div className="p-6 bg-amber-50 dark:bg-amber-900/10 rounded-2xl border border-amber-100 dark:border-amber-900/20 flex flex-col items-center justify-center transition-all hover:shadow-md">
                  <span className="text-sm text-amber-600 dark:text-amber-400 font-bold mb-2">مرضية</span>
                  <span className="text-3xl font-extrabold text-amber-700 dark:text-amber-300">{employeeLeaveBalance.sick}</span>
                  <span className="text-xs text-amber-500 dark:text-amber-500 mt-2 font-medium">يوم متبقي</span>
                </div>
                <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-200 dark:border-zinc-700 flex flex-col items-center justify-center transition-all hover:shadow-md">
                  <span className="text-sm text-zinc-600 dark:text-zinc-400 font-bold mb-2">بدون راتب</span>
                  <span className="text-3xl font-extrabold text-zinc-700 dark:text-zinc-300">{employeeLeaveBalance.unpaid}</span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-500 mt-2 font-medium">يوم مستخدم</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Personal Custody */}
          <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-50 dark:border-zinc-800">
              <CardTitle className="text-lg font-bold flex items-center gap-2 text-zinc-900 dark:text-white">
                <Package className="h-5 w-5 text-violet-500" />
                العهد الشخصية
              </CardTitle>
              {canEditEmployees && (
                <Button variant="outline" size="sm" onClick={() => setIsAddCustodyModalOpen(true)} className="rounded-xl border-zinc-200 dark:border-zinc-800">إضافة عهدة</Button>
              )}
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 border-zinc-200 dark:border-zinc-800">
                    <TableHead className="text-right dark:text-zinc-400">نوع العهدة</TableHead>
                    <TableHead className="text-right dark:text-zinc-400">الوصف</TableHead>
                    <TableHead className="text-right dark:text-zinc-400">تاريخ التسليم</TableHead>
                    <TableHead className="text-right dark:text-zinc-400">الحالة</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employee.custody && employee.custody.length > 0 ? employee.custody.map((item) => (
                    <TableRow key={item.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors border-zinc-200 dark:border-zinc-800">
                      <TableCell className="font-bold text-zinc-900 dark:text-white">{item.type}</TableCell>
                      <TableCell className="text-sm text-zinc-600 dark:text-zinc-400 font-medium">{item.description}</TableCell>
                      <TableCell className="text-sm text-zinc-600 dark:text-zinc-400 font-medium">{item.dateAssigned}</TableCell>
                      <TableCell>
                        <Badge variant={item.status === 'active' ? 'success' : 'secondary'} className={cn(
                          "rounded-full px-3 py-1 font-bold border-none",
                          item.status === 'active' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-400'
                        )}>
                          {item.status === 'active' ? 'في العهدة' : 'تم الإرجاع'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow className="border-zinc-200 dark:border-zinc-800">
                      <TableCell colSpan={4} className="text-center text-zinc-500 dark:text-zinc-400 py-12">لا توجد عهد مسجلة</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Custody Modal */}
      {isAddCustodyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">إضافة عهدة جديدة</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsAddCustodyModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6">
              <form id="add-custody-form" onSubmit={handleAddCustody} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">نوع العهدة</label>
                  <Input required placeholder="مثال: لابتوب، سيارة، هاتف..." value={newCustody.type} onChange={e => setNewCustody({...newCustody, type: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الوصف</label>
                  <Input required placeholder="مثال: MacBook Pro M2" value={newCustody.description} onChange={e => setNewCustody({...newCustody, description: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">تاريخ التسليم</label>
                  <Input required type="date" value={newCustody.dateAssigned} onChange={e => setNewCustody({...newCustody, dateAssigned: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
              </form>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsAddCustodyModalOpen(false)} className="rounded-xl border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800">إلغاء</Button>
              <Button type="submit" form="add-custody-form" className="rounded-xl bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-500/20">حفظ العهدة</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
