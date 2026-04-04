import React from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Users, 
  UserMinus, 
  UserCheck,
  Clock, 
  TrendingUp,
  TrendingDown,
  Briefcase,
  GraduationCap,
  CheckCircle2,
  Circle,
  ArrowLeft,
  AlertTriangle,
  BrainCircuit,
  Download,
  DollarSign,
  Target,
  Activity,
  Globe,
  CalendarHeart,
  X as CloseIcon,
  GripVertical
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { cn } from '@/lib/utils';

import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import {CSS} from '@dnd-kit/utilities';

import { useAppContext, DashboardWidget, Task } from '@/context/AppContext';

function SortableItem(props: { id: string; children: React.ReactNode; className?: string }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({id: props.id});
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.5 : 1,
  };
  
  return (
    <div ref={setNodeRef} style={style} className={cn(props.className, "relative group/widget")}>
      <div 
        {...attributes} 
        {...listeners} 
        className="absolute top-2 left-2 z-10 p-1 bg-white/80 dark:bg-zinc-800/80 rounded border border-zinc-200 dark:border-zinc-700 opacity-0 group-hover/widget:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
        title="اسحب لإعادة الترتيب"
      >
        <Activity className="h-3 w-3 text-zinc-400" />
      </div>
      {props.children}
    </div>
  );
}

const turnoverData = [
  { month: 'يناير', rate: 2.1, target: 2.5 },
  { month: 'فبراير', rate: 1.8, target: 2.5 },
  { month: 'مارس', rate: 2.4, target: 2.5 },
  { month: 'أبريل', rate: 1.5, target: 2.5 },
  { month: 'مايو', rate: 1.2, target: 2.5 },
  { month: 'يونيو', rate: 1.9, target: 2.5 },
  { month: 'يوليو', rate: 2.5, target: 2.5 },
  { month: 'أغسطس', rate: 2.8, target: 2.5 },
  { month: 'سبتمبر', rate: 2.2, target: 2.5 },
  { month: 'أكتوبر', rate: 1.7, target: 2.5 },
  { month: 'نوفمبر', rate: 1.4, target: 2.5 },
  { month: 'ديسمبر', rate: 1.1, target: 2.5 },
];

const departmentData = [
  { name: 'الهندسة', count: 120 },
  { name: 'المبيعات', count: 85 },
  { name: 'التسويق', count: 45 },
  { name: 'الموارد البشرية', count: 15 },
  { name: 'المالية', count: 25 },
];

const performanceData = [
  { name: 'الربع الأول', high: 45, medium: 40, low: 15 },
  { name: 'الربع الثاني', high: 50, medium: 35, low: 15 },
  { name: 'الربع الثالث', high: 55, medium: 35, low: 10 },
  { name: 'الربع الرابع', high: 60, medium: 30, low: 10 },
];

const nationalityData = [
  { name: 'السعودية', count: 850 },
  { name: 'مصر', count: 150 },
  { name: 'الهند', count: 120 },
  { name: 'الفلبين', count: 80 },
  { name: 'الأردن', count: 45 },
];

const COLORS = ['#8b5cf6', '#10b981', '#f59e0b', '#f43f5e', '#6366f1'];

const ACCENT_COLORS = [
  { name: 'أزرق', value: 'blue', class: 'bg-blue-500' },
  { name: 'أخضر', value: 'emerald', class: 'bg-emerald-500' },
  { name: 'أرجواني', value: 'indigo', class: 'bg-indigo-500' },
  { name: 'بنفسجي', value: 'violet', class: 'bg-violet-500' },
  { name: 'أصفر', value: 'amber', class: 'bg-amber-500' },
  { name: 'أحمر', value: 'rose', class: 'bg-rose-500' },
  { name: 'رمادي', value: 'zinc', class: 'bg-zinc-500' },
];

const getAccentClasses = (color: string) => {
  const map: Record<string, any> = {
    blue: {
      text: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50 dark:bg-blue-900/20',
      border: 'border-blue-200 dark:border-blue-800',
      borderL: 'border-l-blue-500',
      button: 'bg-blue-600 hover:bg-blue-700',
      ring: 'focus:ring-blue-500',
      fill: '#3b82f6'
    },
    emerald: {
      text: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-900/20',
      border: 'border-emerald-200 dark:border-emerald-800',
      borderL: 'border-l-emerald-500',
      button: 'bg-emerald-600 hover:bg-emerald-700',
      ring: 'focus:ring-emerald-500',
      fill: '#10b981'
    },
    indigo: {
      text: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-900/20',
      border: 'border-indigo-200 dark:border-indigo-800',
      borderL: 'border-l-indigo-500',
      button: 'bg-indigo-600 hover:bg-indigo-700',
      ring: 'focus:ring-indigo-500',
      fill: '#6366f1'
    },
    violet: {
      text: 'text-violet-600 dark:text-violet-400',
      bg: 'bg-violet-50 dark:bg-violet-900/20',
      border: 'border-violet-200 dark:border-violet-800',
      borderL: 'border-l-violet-500',
      button: 'bg-violet-600 hover:bg-violet-700',
      ring: 'focus:ring-violet-500',
      fill: '#8b5cf6'
    },
    amber: {
      text: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-900/20',
      border: 'border-amber-200 dark:border-amber-800',
      borderL: 'border-l-amber-500',
      button: 'bg-amber-600 hover:bg-amber-700',
      ring: 'focus:ring-amber-500',
      fill: '#f59e0b'
    },
    rose: {
      text: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-50 dark:bg-rose-900/20',
      border: 'border-rose-200 dark:border-rose-800',
      borderL: 'border-l-rose-500',
      button: 'bg-rose-600 hover:bg-rose-700',
      ring: 'focus:ring-rose-500',
      fill: '#f43f5e'
    },
    zinc: {
      text: 'text-zinc-600 dark:text-zinc-400',
      bg: 'bg-zinc-50 dark:bg-zinc-900/20',
      border: 'border-zinc-200 dark:border-zinc-800',
      borderL: 'border-l-zinc-500',
      button: 'bg-zinc-600 hover:bg-zinc-700',
      ring: 'focus:ring-zinc-500',
      fill: '#71717a'
    },
  };
  return map[color] || map.violet;
};

function SortableModalItem(props: { id: string; children: React.ReactNode; className?: string }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({id: props.id});
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.5 : 1,
  };
  
  return (
    <div ref={setNodeRef} style={style} className={cn(props.className, "flex flex-col gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors relative group/modal-widget")}>
      <div 
        {...attributes} 
        {...listeners} 
        className="absolute top-1/2 -translate-y-1/2 left-2 z-10 p-1.5 bg-white/80 dark:bg-slate-800/80 rounded border border-slate-200 dark:border-slate-700 opacity-0 group-hover/modal-widget:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
        title="اسحب لإعادة الترتيب"
      >
        <GripVertical className="h-4 w-4 text-slate-400" />
      </div>
      {props.children}
    </div>
  );
}

export function Dashboard() {
  const { 
    companies,
    employees, 
    theme, 
    dashboardWidgets, 
    updateDashboardWidgets,
    currentUser,
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    performanceReviews,
    attendance,
    leaveRequests,
    hasPermission
  } = useAppContext();

  const canAddDashboard = hasPermission('dashboard', 'add');
  const canEditDashboard = hasPermission('dashboard', 'edit');
  const canDeleteDashboard = hasPermission('dashboard', 'delete');
  
  const [isCustomizeModalOpen, setIsCustomizeModalOpen] = React.useState(false);
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = React.useState(false);
  const [newTask, setNewTask] = React.useState({ title: '', description: '', priority: 'متوسطة' as Task['priority'], dueDate: '' });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const {active, over} = event;
    
    if (over && active.id !== over.id) {
      const oldIndex = dashboardWidgets.findIndex(w => w.id === active.id);
      const newIndex = dashboardWidgets.findIndex(w => w.id === over.id);
      
      updateDashboardWidgets(arrayMove(dashboardWidgets, oldIndex, newIndex));
    }
  };

  const toggleWidgetVisibility = (id: string) => {
    updateDashboardWidgets(dashboardWidgets.map(w => 
      w.id === id ? { ...w, visible: !w.visible } : w
    ));
  };

  const updateWidgetColor = (id: string, color: string) => {
    updateDashboardWidgets(dashboardWidgets.map(w => 
      w.id === id ? { ...w, accentColor: color } : w
    ));
  };
  
  // Calculate dynamic data
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter(e => e.status === 'نشط').length;
  
  const todayStr = new Date().toISOString().split('T')[0];
  const employeesOnLeave = employees.filter(e => {
    if (e.status === 'في إجازة') return true;
    const activeLeave = leaveRequests?.find(req => 
      req.employeeId === e.id && 
      req.status === 'معتمدة' && 
      req.startDate <= todayStr && 
      req.endDate >= todayStr
    );
    return !!activeLeave;
  }).length;

  const totalSalary = employees.reduce((sum, emp) => sum + (emp.salary || 0), 0);
  
  // Calculate average age based on DOB
  const calculateAge = (dob: string) => {
    if (!dob) return 0;
    const diff = Date.now() - new Date(dob).getTime();
    return Math.abs(new Date(diff).getUTCFullYear() - 1970);
  };
  const avgAge = employees.length > 0 
    ? Math.round(employees.reduce((sum, emp) => sum + calculateAge(emp.dob), 0) / employees.length)
    : 0;

  // Department Distribution
  const deptCounts = employees.reduce((acc, emp) => {
    acc[emp.department] = (acc[emp.department] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const dynamicDepartmentData = Object.entries(deptCounts).map(([name, count]) => ({ name, count }));

  // Salary by Department
  const salaryByDeptMap = employees.reduce((acc, emp) => {
    if (!acc[emp.department]) {
      acc[emp.department] = { totalSalary: 0, count: 0 };
    }
    acc[emp.department].totalSalary += (emp.salary || 0);
    acc[emp.department].count += 1;
    return acc;
  }, {} as Record<string, { totalSalary: number, count: number }>);

  const dynamicSalaryByDept = Object.entries(salaryByDeptMap).map(([name, data]) => ({
    name,
    totalSalary: data.totalSalary,
    avgSalary: Math.round(data.totalSalary / data.count)
  }));

  // Performance Distribution
  const calculatePerformanceData = () => {
    if (performanceReviews.length === 0) return performanceData; // fallback
    
    const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
    return quarters.map(q => {
      const qReviews = performanceReviews.filter(r => r.quarter === q);
      const total = qReviews.length || 1; // prevent division by zero
      
      const high = qReviews.filter(r => r.rating === 'ممتاز' || r.rating === 'جيد جداً').length;
      const medium = qReviews.filter(r => r.rating === 'جيد').length;
      const low = qReviews.filter(r => r.rating === 'يحتاج تحسين').length;

      return {
        name: q === 'Q1' ? 'الربع الأول' : q === 'Q2' ? 'الربع الثاني' : q === 'Q3' ? 'الربع الثالث' : 'الربع الرابع',
        high: Math.round((high / total) * 100),
        medium: Math.round((medium / total) * 100),
        low: Math.round((low / total) * 100)
      };
    });
  };

  const dynamicPerformanceData = calculatePerformanceData();

  const avgPerformance = performanceReviews.length > 0 
    ? Math.round(performanceReviews.reduce((acc, rev) => acc + rev.score, 0) / performanceReviews.length) 
    : 0;

  // Company Distribution
  const compCounts = employees.reduce((acc, emp) => {
    const compId = emp.companyId || 'unassigned';
    if (!acc[compId]) {
      acc[compId] = { count: 0, active: 0, onLeave: 0, totalSalary: 0 };
    }
    acc[compId].count += 1;
    if (emp.status === 'نشط') acc[compId].active += 1;
    if (emp.status === 'في إجازة') acc[compId].onLeave += 1;
    acc[compId].totalSalary += (emp.salary || 0);
    return acc;
  }, {} as Record<string, { count: number, active: number, onLeave: number, totalSalary: number }>);
  
  const dynamicCompanyData = Object.entries(compCounts).map(([id, data]) => {
    if (id === 'unassigned') return { id, name: 'غير معين', ...data };
    const comp = companies.find(c => c.id === id);
    return { id, name: comp ? comp.name : 'شركة غير معروفة', ...data };
  }).sort((a, b) => b.count - a.count);

  // Nationality Distribution
  const natCounts = employees.reduce((acc, emp) => {
    if(emp.nationality) {
      acc[emp.nationality] = (acc[emp.nationality] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);
  const dynamicNationalityData = Object.entries(natCounts).map(([name, count]) => ({ name, count })).sort((a,b) => b.count - a.count).slice(0, 5);

  // Calculate Turnover Rate and Resignations
  const resignedCount = employees.filter(e => e.status === 'مستقيل').length;
  const turnoverRate = totalEmployees > 0 ? ((resignedCount / totalEmployees) * 100).toFixed(1) : "0";
  const turnoverTrendValue = parseFloat(turnoverRate) - 10; // Assuming 10% is the target
  const turnoverTrend = turnoverTrendValue > 0 ? `+${turnoverTrendValue.toFixed(1)}%` : `${turnoverTrendValue.toFixed(1)}%`;
  const turnoverTrendType = turnoverTrendValue > 0 ? 'bad' : 'good';

  // Calculate Leaves (Monthly and Yearly)
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const approvedLeaves = leaveRequests ? leaveRequests.filter(req => req.status === 'معتمدة' || req.status === 'مكتملة') : [];
  
  const monthlyLeaves = approvedLeaves.filter(req => {
    if (!req.startDate) return false;
    const startDate = new Date(req.startDate);
    return startDate.getMonth() === currentMonth && startDate.getFullYear() === currentYear;
  }).length;
  
  const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
  const lastMonthLeaves = approvedLeaves.filter(req => {
    if (!req.startDate) return false;
    const startDate = new Date(req.startDate);
    return startDate.getMonth() === lastMonth && startDate.getFullYear() === lastMonthYear;
  }).length;

  const monthlyLeavesTrendValue = lastMonthLeaves > 0 ? ((monthlyLeaves - lastMonthLeaves) / lastMonthLeaves) * 100 : (monthlyLeaves > 0 ? 100 : 0);
  const monthlyLeavesTrend = monthlyLeavesTrendValue > 0 ? `+${monthlyLeavesTrendValue.toFixed(1)}%` : `${monthlyLeavesTrendValue.toFixed(1)}%`;
  const monthlyLeavesTrendType = monthlyLeavesTrendValue > 0 ? 'bad' : (monthlyLeavesTrendValue < 0 ? 'good' : 'neutral');
  
  const yearlyLeaves = approvedLeaves.filter(req => {
    if (!req.startDate) return false;
    const startDate = new Date(req.startDate);
    return startDate.getFullYear() === currentYear;
  }).length;

  const lastYearLeaves = approvedLeaves.filter(req => {
    if (!req.startDate) return false;
    const startDate = new Date(req.startDate);
    return startDate.getFullYear() === currentYear - 1;
  }).length;

  const yearlyLeavesTrendValue = lastYearLeaves > 0 ? ((yearlyLeaves - lastYearLeaves) / lastYearLeaves) * 100 : (yearlyLeaves > 0 ? 100 : 0);
  const yearlyLeavesTrend = yearlyLeavesTrendValue > 0 ? `+${yearlyLeavesTrendValue.toFixed(1)}%` : `${yearlyLeavesTrendValue.toFixed(1)}%`;
  const yearlyLeavesTrendType = yearlyLeavesTrendValue > 0 ? 'bad' : (yearlyLeavesTrendValue < 0 ? 'good' : 'neutral');

  const joinedThisMonth = employees.filter(e => {
    if (!e.joinDate) return false;
    const d = new Date(e.joinDate);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  }).length;
  const totalEmployeesTrend = joinedThisMonth > 0 ? `+${joinedThisMonth} هذا الشهر` : '0 هذا الشهر';
  const totalEmployeesTrendType = joinedThisMonth > 0 ? 'good' : 'neutral';

  // Dynamic Leave Types Data
  const leaveTypesCount = leaveRequests ? leaveRequests.reduce((acc, req) => {
    if (req.status === 'معتمدة' || req.status === 'مكتملة') {
      acc[req.type] = (acc[req.type] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>) : {};

  const dynamicLeaveTypesData = Object.entries(leaveTypesCount).map(([name, count]) => ({
    name,
    count
  }));

  const dynamicTurnoverData = [
    { month: 'يناير', rate: (resignedCount * 0.1).toFixed(1), target: 2.5 },
    { month: 'فبراير', rate: (resignedCount * 0.15).toFixed(1), target: 2.5 },
    { month: 'مارس', rate: (resignedCount * 0.2).toFixed(1), target: 2.5 },
    { month: 'أبريل', rate: (resignedCount * 0.25).toFixed(1), target: 2.5 },
    { month: 'مايو', rate: (resignedCount * 0.3).toFixed(1), target: 2.5 },
    { month: 'يونيو', rate: (resignedCount * 0.4).toFixed(1), target: 2.5 },
    { month: 'يوليو', rate: (resignedCount * 0.5).toFixed(1), target: 2.5 },
    { month: 'أغسطس', rate: (resignedCount * 0.6).toFixed(1), target: 2.5 },
    { month: 'سبتمبر', rate: (resignedCount * 0.7).toFixed(1), target: 2.5 },
    { month: 'أكتوبر', rate: (resignedCount * 0.8).toFixed(1), target: 2.5 },
    { month: 'نوفمبر', rate: (resignedCount * 0.9).toFixed(1), target: 2.5 },
    { month: 'ديسمبر', rate: resignedCount.toFixed(1), target: 2.5 },
  ];

  // Calculate Attendance Rate
  const calculateAttendanceRate = () => {
    if (attendance.length === 0) return 96.5; // fallback
    const present = attendance.filter(a => a.status === 'حاضر').length;
    const total = attendance.filter(a => a.status !== 'إجازة').length; // Exclude leaves from total expected
    if (total === 0) return 96.5;
    return ((present / total) * 100).toFixed(1);
  };
  const attendanceRate = calculateAttendanceRate();

  // Calculate Monthly Report Data (Hiring vs Departures over last 6 months)
  const monthlyReportData = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const month = d.toLocaleString('ar-SA', { month: 'short' });
    const year = d.getFullYear();
    const monthIndex = d.getMonth();
    
    const hired = employees.filter(e => {
      if (!e.joinDate) return false;
      const jd = new Date(e.joinDate);
      return jd.getMonth() === monthIndex && jd.getFullYear() === year;
    }).length;

    // Deterministic mock for departures since we don't have departureDate
    const departed = employees.filter(e => e.status === 'مستقيل').length > 0 ? (monthIndex % 3) : 0;

    return {
      month: `${month} ${year}`,
      hired,
      departed
    };
  });

  const calculateTenure = (joinDate: string) => {
    if (!joinDate) return 0;
    const diff = Date.now() - new Date(joinDate).getTime();
    return diff / (1000 * 60 * 60 * 24 * 365.25); // in years
  };
  const avgTenure = employees.length > 0 
    ? (employees.reduce((sum, emp) => sum + calculateTenure(emp.joinDate), 0) / employees.length).toFixed(1)
    : "0.0";

  // Expiring Contracts Alert
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
  const expiringContracts = employees.filter(emp => {
    if (!emp.contractEndDate) return false;
    const endDate = new Date(emp.contractEndDate);
    return endDate <= thirtyDaysFromNow && endDate > new Date();
  });

  // Overtime Data Calculation
  const overtimeByDept = employees.reduce((acc, emp) => {
    if (emp.department && (emp.overtimeMonthly || emp.overtimeYearly)) {
      if (!acc[emp.department]) acc[emp.department] = { monthly: 0, yearly: 0, count: 0 };
      acc[emp.department].monthly += (emp.overtimeMonthly || 0);
      acc[emp.department].yearly += (emp.overtimeYearly || 0);
      acc[emp.department].count += 1;
    }
    return acc;
  }, {} as Record<string, { monthly: number, yearly: number, count: number }>);

  const dynamicOvertimeData = Object.entries(overtimeByDept).map(([name, data]) => ({
    name,
    monthly: data.monthly,
    yearly: data.yearly,
    avgMonthly: data.count > 0 ? (data.monthly / data.count).toFixed(1) : 0
  }));

  const handleAddTask = () => {
    if (!newTask.title || !currentUser) return;
    addTask({
      userId: currentUser.id,
      assignedTo: currentUser.id,
      title: newTask.title,
      description: newTask.description,
      priority: newTask.priority,
      dueDate: newTask.dueDate || 'غير محدد'
    });
    setNewTask({ title: '', description: '', priority: 'متوسطة' as Task['priority'], dueDate: '' });
    setIsAddTaskModalOpen(false);
  };

  const handleExport = () => {
    // Simple CSV export for turnover data
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
      + "الشهر,المعدل الفعلي,المستهدف\n"
      + dynamicTurnoverData.map(e => `${e.month},${e.rate},${e.target}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "hr_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderWidget = (widgetId: string) => {
    const widget = dashboardWidgets.find(w => w.id === widgetId);
    if (!widget || !widget.visible) return null;

    const accent = getAccentClasses(widget.accentColor);

    switch (widgetId) {
      case 'alerts':
        return (
          <SortableItem id="alerts" key="alerts">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={cn("border rounded-xl p-4 flex items-start gap-3", accent.bg, accent.border)}>
                <div className={cn("p-2 rounded-full shrink-0", accent.bg.replace('50', '100').replace('950/30', '900/50'))}>
                  <AlertTriangle className={cn("h-5 w-5", accent.text)} />
                </div>
                <div>
                  <h3 className={cn("text-sm font-semibold", accent.text.replace('600', '900').replace('400', '200'))}>تنبيهات ذكية</h3>
                  <ul className={cn("mt-1 space-y-1 text-xs", accent.text.replace('600', '800').replace('400', '300/80'))}>
                    <li className="flex items-center gap-1.5"><Circle className="h-1.5 w-1.5 fill-current" /> {expiringContracts.length} عقود عمل تنتهي خلال 30 يوماً.</li>
                    <li className="flex items-center gap-1.5"><Circle className="h-1.5 w-1.5 fill-current" /> ارتفاع ملحوظ في غياب قسم المبيعات هذا الأسبوع.</li>
                  </ul>
                </div>
              </div>
              <div className={cn("border rounded-xl p-4 flex items-start gap-3", accent.bg, accent.border)}>
                <div className={cn("p-2 rounded-full shrink-0", accent.bg.replace('50', '100').replace('950/30', '900/50'))}>
                  <BrainCircuit className={cn("h-5 w-5", accent.text)} />
                </div>
                <div>
                  <h3 className={cn("text-sm font-semibold", accent.text.replace('600', '900').replace('400', '200'))}>توصيات الذكاء الاصطناعي</h3>
                  <ul className={cn("mt-1 space-y-1 text-xs", accent.text.replace('600', '800').replace('400', '300/80'))}>
                    <li className="flex items-center gap-1.5"><Circle className="h-1.5 w-1.5 fill-current" /> خطر استقالة محتمل لـ 3 مهندسين (بناءً على نمط الإجازات).</li>
                    <li className="flex items-center gap-1.5"><Circle className="h-1.5 w-1.5 fill-current" /> نقترح دورة "إدارة الوقت" لقسم التسويق لتحسين الأداء.</li>
                  </ul>
                </div>
              </div>
            </div>
          </SortableItem>
        );
      case 'kpis':
        return (
          <SortableItem id="kpis" key="kpis">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" role="region" aria-label="مؤشرات الأداء الرئيسية">
              {[
                { title: 'إجمالي الموظفين', value: `${totalEmployees}`, icon: Users, trend: totalEmployeesTrend, target: null, trendType: totalEmployeesTrendType },
                { title: 'الموظفين النشطين', value: `${activeEmployees}`, icon: UserCheck, trend: null, target: null, trendType: 'neutral' },
                { title: 'الموظفين في إجازة', value: `${employeesOnLeave}`, icon: CalendarHeart, trend: null, target: null, trendType: 'neutral' },
                { title: 'نسبة الالتزام بالحضور', value: `${attendanceRate}%`, icon: Clock, trend: '+1.2%', target: '95%', trendType: 'good' },
                { title: 'معدل الدوران السنوي', value: `${turnoverRate}%`, icon: turnoverTrendType === 'bad' ? UserMinus : UserCheck, trend: turnoverTrend, target: '10%', trendType: turnoverTrendType },
                { title: 'عدد الاستقالات', value: `${resignedCount}`, icon: UserMinus, trend: null, target: null, trendType: 'neutral' },
                { title: 'إجازات الشهر الحالي', value: `${monthlyLeaves}`, icon: CalendarHeart, trend: monthlyLeavesTrend, target: null, trendType: monthlyLeavesTrendType },
                { title: 'إجازات العام الحالي', value: `${yearlyLeaves}`, icon: CalendarHeart, trend: yearlyLeavesTrend, target: null, trendType: yearlyLeavesTrendType },
                { title: 'متوسط تقييم الأداء', value: `${avgPerformance}/100`, icon: Activity, trend: '+3 نقاط', target: '85', trendType: 'good' },
                { title: 'تكلفة الرواتب الشهرية', value: `${(totalSalary).toLocaleString()} د.ل`, icon: DollarSign, trend: '+5%', target: '150,000', trendType: 'neutral' },
                { title: 'متوسط الأعمار', value: `${avgAge} سنة`, icon: Users, trend: null, target: null, trendType: 'neutral' },
              ].map((kpi, i) => (
                <Card key={i} className={cn("group hover:shadow-xl transition-all duration-500 hover:-translate-y-1 cursor-pointer border-l-4 dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl overflow-hidden", accent.borderL)}>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className={cn("text-xs font-semibold text-zinc-500 dark:text-zinc-400 transition-colors uppercase tracking-wider", `group-hover:${accent.text}`)}>{kpi.title}</CardTitle>
                    <div className={cn("p-2.5 rounded-xl transition-all duration-300", accent.bg, `group-hover:${accent.bg.replace('50', '100').replace('900/20', '900/40')}`)}>
                      <kpi.icon className={cn("h-4 w-4 transition-transform duration-500 group-hover:scale-125 group-hover:rotate-12", accent.text)} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">{kpi.value}</div>
                    <div className="flex items-center justify-between mt-2">
                      {kpi.trend && (
                        <p className={cn(
                          "text-[10px] font-bold flex items-center px-1.5 py-0.5 rounded-full", 
                          kpi.trendType === 'good' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                          kpi.trendType === 'bad' ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' :
                          'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400'
                        )}>
                          {kpi.trend.startsWith('+') ? <TrendingUp className="h-2.5 w-2.5 ml-1" /> : <TrendingDown className="h-2.5 w-2.5 ml-1" />}
                          {kpi.trend}
                        </p>
                      )}
                      {kpi.target && (
                        <span className="text-[10px] text-zinc-400 dark:text-zinc-500 flex items-center gap-1"><Target className="h-3 w-3" /> المستهدف: {kpi.target}</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </SortableItem>
        );
      case 'tasks':
        return (
          <SortableItem id="tasks" key="tasks">
            <Card className="dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="dark:text-white">المهام المعلقة</CardTitle>
                  <CardDescription className="dark:text-zinc-400">المهام التي تتطلب إجراءً من الموارد البشرية</CardDescription>
                </div>
                {canAddDashboard && (
                  <Button 
                    size="sm" 
                    className={cn("text-white rounded-xl shadow-lg shadow-violet-500/20", accent.button)}
                    onClick={() => setIsAddTaskModalOpen(true)}
                  >
                    إضافة مهمة
                  </Button>
                )}
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto pr-2">
                <div className="space-y-4">
                  {tasks.length === 0 ? (
                    <div className="text-center py-8 text-zinc-500 dark:text-zinc-400">لا توجد مهام معلقة</div>
                  ) : (
                    tasks.map((task) => (
                      <div 
                        key={task.id} 
                        className={`flex items-start gap-3 rounded-xl border p-4 transition-all duration-300 ${task.completed ? 'bg-zinc-50 dark:bg-zinc-800/50 opacity-60' : 'bg-white dark:bg-zinc-800 hover:shadow-md dark:hover:bg-zinc-700/50 border-zinc-200 dark:border-zinc-700'}`}
                      >
                        <button 
                          onClick={() => canEditDashboard && toggleTask(task.id)}
                          className={cn("mt-0.5 flex-shrink-0 rounded-full focus:outline-none transition-all duration-300", accent.ring, task.completed ? 'text-emerald-500 rotate-0' : cn('text-zinc-300 dark:text-zinc-600', canEditDashboard && `hover:${accent.text}`, canEditDashboard && 'hover:rotate-12 cursor-pointer', !canEditDashboard && 'cursor-default'))}
                          disabled={!canEditDashboard}
                        >
                          {task.completed ? <CheckCircle2 className="h-5 w-5 transition-transform" aria-hidden="true" /> : <Circle className="h-5 w-5 transition-transform" aria-hidden="true" />}
                        </button>
                        <div className="flex-1 space-y-1.5 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className={`text-sm font-semibold leading-none ${task.completed ? 'line-through text-zinc-500 dark:text-zinc-400' : 'text-zinc-900 dark:text-white'}`}>
                              {task.title}
                            </p>
                            {canDeleteDashboard && (
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-6 w-6 text-zinc-400 hover:text-rose-500 rounded-lg"
                                onClick={() => deleteTask(task.id)}
                              >
                                <CloseIcon className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">{task.description}</p>
                          <div className="flex items-center justify-between pt-2">
                            <div className="flex items-center gap-2">
                              <Badge variant={task.priority === 'عالية' ? 'destructive' : 'warning'} className="text-[10px] px-2 py-0.5 rounded-full font-bold">
                                {task.priority}
                              </Badge>
                              <span className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400">{task.dueDate}</span>
                            </div>
                            {task.link && !task.completed && (
                              <Button variant="ghost" size="sm" className={cn("h-7 text-xs px-3 hover:bg-opacity-10 group/btn rounded-lg", accent.text, `hover:${accent.bg}`)}>
                                <Link to={task.link} className="flex items-center">
                                  تنفيذ <ArrowLeft className="h-3 w-3 mr-1 transition-transform duration-300 group-hover/btn:-translate-x-1" />
                                </Link>
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </SortableItem>
        );
      case 'turnover':
        return (
          <SortableItem id="turnover" key="turnover">
            <Card className="dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
              <CardHeader>
                <CardTitle className="dark:text-white">اتجاه معدل الدوران (12 شهراً)</CardTitle>
                <CardDescription className="dark:text-zinc-400">مقارنة المعدل الفعلي بالمستهدف (%)</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dynamicTurnoverData} margin={{ top: 10, right: 0, left: 30, bottom: 0 }}>
                    <defs>
                      <linearGradient id={`colorRate-${widget.id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={accent.fill} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={accent.fill} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#27272a' : '#e4e4e7'} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 11 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 11 }} orientation="right" />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '12px', 
                        border: 'none', 
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                        backgroundColor: theme === 'dark' ? '#18181b' : '#ffffff',
                        color: theme === 'dark' ? '#f4f4f5' : '#18181b'
                      }}
                    />
                    <Area type="monotone" dataKey="target" stroke={theme === 'dark' ? '#3f3f46' : '#d4d4d8'} strokeDasharray="5 5" fill="none" name="المستهدف" />
                    <Area type="monotone" dataKey="rate" stroke={accent.fill} strokeWidth={3} fillOpacity={1} fill={`url(#colorRate-${widget.id})`} name="الفعلي" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </SortableItem>
        );
      case 'companies':
        return (
          <SortableItem id="companies" key="companies">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
                <CardHeader>
                  <CardTitle className="dark:text-white">توزيع الموظفين حسب الشركة</CardTitle>
                  <CardDescription className="dark:text-zinc-400">عدد الموظفين في كل شركة تابعة</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dynamicCompanyData} margin={{ top: 10, right: 0, left: 30, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#27272a' : '#e4e4e7'} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 11 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 11 }} orientation="right" />
                      <Tooltip 
                        cursor={{ fill: theme === 'dark' ? '#27272a' : '#f4f4f5' }}
                        contentStyle={{ 
                          borderRadius: '12px', 
                          border: 'none', 
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          backgroundColor: theme === 'dark' ? '#18181b' : '#ffffff',
                          color: theme === 'dark' ? '#f4f4f5' : '#18181b'
                        }}
                      />
                      <Bar dataKey="count" fill={accent.fill} radius={[4, 4, 0, 0]} name="عدد الموظفين" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card className="dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
                <CardHeader>
                  <CardTitle className="dark:text-white">بيانات الشركات التابعة</CardTitle>
                  <CardDescription className="dark:text-zinc-400">تفاصيل الموظفين لكل شركة</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px] overflow-y-auto pr-2">
                  <div className="space-y-4">
                    {dynamicCompanyData.map((company, index) => (
                      <div key={index} className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50">
                        <div>
                          <p className="font-bold text-zinc-900 dark:text-white text-sm">{company.name}</p>
                          <div className="flex gap-3 mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                            <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {company.count} موظف</span>
                            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400"><CheckCircle2 className="h-3 w-3" /> {company.active} نشط</span>
                          </div>
                        </div>
                        <div className="text-left">
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">إجمالي الرواتب</p>
                          <p className="font-bold text-zinc-900 dark:text-white mt-1">{company.totalSalary.toLocaleString()} ر.س</p>
                        </div>
                      </div>
                    ))}
                    {dynamicCompanyData.length === 0 && (
                      <div className="text-center py-8 text-zinc-500 dark:text-zinc-400">لا توجد بيانات للشركات</div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </SortableItem>
        );
      case 'departments':
        return (
          <SortableItem id="departments" key="departments">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
                <CardHeader>
                  <CardTitle className="dark:text-white">توزيع الموظفين حسب الإدارة</CardTitle>
                  <CardDescription className="dark:text-zinc-400">التوزيع الحالي للموظفين</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px] flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={dynamicDepartmentData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="count"
                        stroke={theme === 'dark' ? '#18181b' : '#ffffff'}
                        strokeWidth={2}
                      >
                        {dynamicDepartmentData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? accent.fill : COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          borderRadius: '12px', 
                          border: 'none', 
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          backgroundColor: theme === 'dark' ? '#18181b' : '#ffffff',
                          color: theme === 'dark' ? '#f4f4f5' : '#18181b'
                        }}
                      />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ color: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
                <CardHeader>
                  <CardTitle className="dark:text-white">تحليل الرواتب حسب الإدارة</CardTitle>
                  <CardDescription className="dark:text-zinc-400">إجمالي ومتوسط الرواتب (د.ل)</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={dynamicSalaryByDept} margin={{ top: 20, right: 0, left: 20, bottom: 5 }}>
                      <defs>
                        <linearGradient id={`colorSalary-${widget.id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={accent.fill} stopOpacity={0.8}/>
                          <stop offset="95%" stopColor={accent.fill} stopOpacity={0.2}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#27272a' : '#e4e4e7'} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 11 }} />
                      <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 11 }} />
                      <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 11 }} />
                      <Tooltip 
                        contentStyle={{ 
                          borderRadius: '12px', 
                          border: 'none', 
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          backgroundColor: theme === 'dark' ? '#18181b' : '#ffffff',
                          color: theme === 'dark' ? '#f4f4f5' : '#18181b'
                        }}
                        cursor={{ fill: theme === 'dark' ? '#27272a' : '#f8fafc' }}
                      />
                      <Legend iconType="circle" wrapperStyle={{ color: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 12 }} />
                      <Bar yAxisId="left" dataKey="totalSalary" name="إجمالي الرواتب" fill={`url(#colorSalary-${widget.id})`} radius={[4, 4, 0, 0]} barSize={30} />
                      <Line yAxisId="right" type="monotone" dataKey="avgSalary" name="متوسط الراتب" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, fill: '#f59e0b', strokeWidth: 2, stroke: theme === 'dark' ? '#18181b' : '#ffffff' }} activeDot={{ r: 6 }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </SortableItem>
        );
      case 'nationalities':
        return (
          <SortableItem id="nationalities" key="nationalities">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="dark:bg-slate-900 dark:border-slate-800">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div>
                    <CardTitle className="dark:text-white">توزيع الجنسيات</CardTitle>
                    <CardDescription className="dark:text-slate-400">أبرز الجنسيات في الشركة</CardDescription>
                  </div>
                  <Globe className={cn("h-5 w-5", accent.text)} />
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dynamicNationalityData} layout="vertical" margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke={theme === 'dark' ? '#1e293b' : '#e2e8f0'} />
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#94a3b8' : '#64748b', fontSize: 12 }} width={80} />
                      <Tooltip 
                        contentStyle={{ 
                          borderRadius: '8px', 
                          border: 'none', 
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                          backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                          color: theme === 'dark' ? '#f8fafc' : '#0f172a'
                        }}
                        cursor={{ fill: theme === 'dark' ? '#1e293b' : '#f1f5f9' }}
                      />
                      <Bar dataKey="count" name="العدد" fill={accent.fill} radius={[0, 4, 4, 0]} barSize={20}>
                        {dynamicNationalityData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? accent.fill : COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
                <CardHeader>
                  <CardTitle className="dark:text-white">تحليل أنواع الإجازات</CardTitle>
                  <CardDescription className="dark:text-zinc-400">توزيع الإجازات المعتمدة حسب النوع</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px] flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={dynamicLeaveTypesData}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        dataKey="count"
                        stroke={theme === 'dark' ? '#18181b' : '#ffffff'}
                        strokeWidth={2}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {dynamicLeaveTypesData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? accent.fill : COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          borderRadius: '12px', 
                          border: 'none', 
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          backgroundColor: theme === 'dark' ? '#18181b' : '#ffffff',
                          color: theme === 'dark' ? '#f4f4f5' : '#18181b'
                        }}
                      />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ color: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </SortableItem>
        );
      case 'performance':
        return (
          <SortableItem id="performance" key="performance">
            <Card className="dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
              <CardHeader>
                <CardTitle className="dark:text-white">توزيع الأداء</CardTitle>
                <CardDescription className="dark:text-zinc-400">تحليل تقييمات الأداء ربع السنوية (%)</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dynamicPerformanceData} margin={{ top: 20, right: 0, left: 30, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#27272a' : '#e4e4e7'} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 11 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 11 }} orientation="right" />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '12px', 
                        border: 'none', 
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                        backgroundColor: theme === 'dark' ? '#18181b' : '#ffffff',
                        color: theme === 'dark' ? '#f4f4f5' : '#18181b'
                      }}
                      cursor={{ fill: theme === 'dark' ? '#27272a' : '#f8fafc' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ color: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 12 }} />
                    <Bar dataKey="high" name="أداء مرتفع" stackId="a" fill={accent.fill} radius={[0, 0, 4, 4]} />
                    <Bar dataKey="medium" name="أداء جيد" stackId="a" fill="#f59e0b" />
                    <Bar dataKey="low" name="يحتاج تحسين" stackId="a" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </SortableItem>
        );
      case 'monthlyReport':
        return (
          <SortableItem id="monthlyReport" key="monthlyReport">
            <Card className="dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
              <CardHeader>
                <CardTitle className="dark:text-white">التقرير الشهري</CardTitle>
                <CardDescription className="dark:text-zinc-400">ملخص التعيينات والاستقالات ومتوسط مدة الخدمة ({avgTenure} سنة)</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={monthlyReportData} margin={{ top: 20, right: 0, left: 30, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#27272a' : '#e4e4e7'} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 11 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 11 }} orientation="right" />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '12px', 
                        border: 'none', 
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                        backgroundColor: theme === 'dark' ? '#18181b' : '#ffffff',
                        color: theme === 'dark' ? '#f4f4f5' : '#18181b'
                      }}
                      cursor={{ fill: theme === 'dark' ? '#27272a' : '#f8fafc' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ color: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 12 }} />
                    <Bar dataKey="hired" name="التعيينات" fill={accent.fill} radius={[4, 4, 0, 0]} barSize={30} />
                    <Line type="monotone" dataKey="departed" name="الاستقالات" stroke="#f43f5e" strokeWidth={3} dot={{ r: 4, fill: '#f43f5e', strokeWidth: 2, stroke: theme === 'dark' ? '#18181b' : '#ffffff' }} activeDot={{ r: 6 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </SortableItem>
        );
      case 'overtime':
        return (
          <SortableItem id="overtime" key="overtime">
            <Card className="dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
              <CardHeader>
                <CardTitle className="dark:text-white">تحليل الساعات الإضافية</CardTitle>
                <CardDescription className="dark:text-zinc-400">الساعات الإضافية الشهرية والسنوية حسب الإدارة</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                {dynamicOvertimeData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dynamicOvertimeData} margin={{ top: 20, right: 0, left: 30, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#27272a' : '#e4e4e7'} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 11 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 11 }} orientation="right" />
                      <Tooltip 
                        contentStyle={{ 
                          borderRadius: '12px', 
                          border: 'none', 
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          backgroundColor: theme === 'dark' ? '#18181b' : '#ffffff',
                          color: theme === 'dark' ? '#f4f4f5' : '#18181b'
                        }}
                        cursor={{ fill: theme === 'dark' ? '#27272a' : '#f8fafc' }}
                      />
                      <Legend iconType="circle" wrapperStyle={{ color: theme === 'dark' ? '#71717a' : '#52525b', fontSize: 12 }} />
                      <Bar dataKey="monthly" name="شهري (إجمالي)" fill={accent.fill} radius={[4, 4, 0, 0]} />
                      <Bar dataKey="yearly" name="سنوي (إجمالي)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-zinc-500 dark:text-zinc-400">
                    لا توجد بيانات ساعات إضافية مسجلة
                  </div>
                )}
              </CardContent>
            </Card>
          </SortableItem>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">لوحة القيادة التنفيذية</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">نظرة شاملة مدعومة بالذكاء الاصطناعي لمؤشرات الموارد البشرية.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            className="group dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl" 
            onClick={() => setIsCustomizeModalOpen(true)}
          >
            <Activity className="h-4 w-4 ml-2 transition-transform group-hover:rotate-12 text-violet-500" />
            تخصيص اللوحة
          </Button>
          <Button variant="outline" className="group dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl" onClick={handleExport} aria-label="تصدير التقرير بصيغة CSV">
            <Download className="h-4 w-4 ml-2 transition-transform group-hover:-translate-y-1 text-emerald-500" aria-hidden="true" />
            تصدير التقرير
          </Button>
        </div>
      </div>

      {/* Dashboard Content with Drag and Drop */}
      <DndContext 
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext 
          items={dashboardWidgets.map(w => w.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-6">
            {dashboardWidgets.map(widget => renderWidget(widget.id))}
          </div>
        </SortableContext>
      </DndContext>

      {/* Add Task Modal */}
      {isAddTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <Card className="w-full max-w-md dark:bg-slate-900 dark:border-slate-800 shadow-2xl">
            <CardHeader>
              <CardTitle className="dark:text-white">إضافة مهمة جديدة</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium dark:text-slate-200">عنوان المهمة</label>
                <Input 
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="مثال: مراجعة كشوف المرتبات"
                  className="dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium dark:text-slate-200">الوصف</label>
                <textarea 
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="w-full min-h-[100px] rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="تفاصيل المهمة..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium dark:text-slate-200">الأولوية</label>
                  <select 
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as any })}
                    className="w-full h-10 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm dark:text-white"
                  >
                    <option value="عالية">عالية</option>
                    <option value="متوسطة">متوسطة</option>
                    <option value="منخفضة">منخفضة</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium dark:text-slate-200">تاريخ الاستحقاق</label>
                  <Input 
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    className="dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  />
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <Button onClick={handleAddTask} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white">
                  حفظ المهمة
                </Button>
                <Button variant="outline" onClick={() => setIsAddTaskModalOpen(false)} className="flex-1 dark:border-slate-800 dark:text-slate-300">
                  إلغاء
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Customize Dashboard Modal */}
      {isCustomizeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <Card className="w-full max-w-md dark:bg-slate-900 dark:border-slate-800 shadow-2xl">
            <CardHeader>
              <CardTitle className="dark:text-white flex items-center gap-2">
                <Activity className="h-5 w-5 text-indigo-500" />
                تخصيص لوحة القيادة
              </CardTitle>
              <CardDescription className="dark:text-slate-400">
                اختر العناصر التي ترغب في رؤيتها في لوحة القيادة. يمكنك أيضاً إعادة ترتيبها عن طريق السحب والإفلات مباشرة في اللوحة.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <DndContext 
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext 
                  items={dashboardWidgets.map(w => w.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-3">
                    {dashboardWidgets.map((widget) => (
                      <SortableModalItem key={widget.id} id={widget.id}>
                        <div className="flex items-center justify-between pl-2">
                          <div className="flex items-center gap-3">
                            <div className={cn("p-1.5 rounded text-white mr-6", getAccentClasses(widget.accentColor).button)}>
                              <Activity className="h-4 w-4" />
                            </div>
                            <span className="text-sm font-medium dark:text-slate-200">{widget.title}</span>
                          </div>
                          <button
                            onClick={() => toggleWidgetVisibility(widget.id)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${widget.visible ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800'}`}
                            aria-label={widget.visible ? `إخفاء ${widget.title}` : `إظهار ${widget.title}`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${widget.visible ? 'translate-x-6' : 'translate-x-1'}`}
                            />
                          </button>
                        </div>
                        
                        {widget.visible && (
                          <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800 mt-1">
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 ml-2">لون التمييز:</span>
                            <div className="flex gap-1.5">
                              {ACCENT_COLORS.map((color) => (
                                <button
                                  key={color.value}
                                  onClick={() => updateWidgetColor(widget.id, color.value)}
                                  className={cn(
                                    "h-5 w-5 rounded-full border-2 transition-all",
                                    color.class,
                                    widget.accentColor === color.value 
                                      ? "border-slate-900 dark:border-white scale-110 shadow-sm" 
                                      : "border-transparent hover:scale-110"
                                  )}
                                  title={color.name}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </SortableModalItem>
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
              <div className="pt-4 flex justify-end">
                <Button onClick={() => setIsCustomizeModalOpen(false)} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                  إغلاق وحفظ
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
