import React, { createContext, useContext, useState, useEffect } from 'react';

// --- Types ---
export type UserRole = 'Admin' | 'HR' | 'Manager' | 'Employee';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface CustodyItem {
  id: string;
  type: string;
  description: string;
  dateAssigned: string;
  status: 'active' | 'returned';
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  status: 'نشط' | 'في إجازة' | 'مستقيل';
  joinDate: string;
  email: string;
  phone: string;
  nationality: string;
  country: string;
  city: string;
  dob: string;
  salary: number;
  bankAccount: string;
  contractType: 'سنوي' | 'متعاون' | 'متعاون مؤقت' | 'عمالة أجنبية' | 'متدرب';
  contractEndDate: string;
  managerId?: string;
  custody?: CustodyItem[];
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  year: string;
  quarter: string;
  rating: 'ممتاز' | 'جيد جداً' | 'جيد' | 'يحتاج تحسين';
  score: number;
  comments: string;
}

export interface SalaryScale {
  id: string;
  role: string;
  minSalary: number;
  maxSalary: number;
  baseSalary: number;
}

export interface Department {
  id: string;
  name: string;
  managerId?: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  status: 'حاضر' | 'غائب' | 'متأخر' | 'إجازة';
  checkIn?: string;
  checkOut?: string;
}

export interface LeaveBalance {
  employeeId: string;
  annual: number;
  sick: number;
  unpaid: number;
}

export interface TrainingCourse {
  id: string;
  title: string;
  instructor: string;
  startDate: string;
  endDate: string;
  status: 'قادم' | 'مكتمل' | 'مفتوح للتسجيل';
  enrolled: number;
  maxCapacity: number;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  status: 'قيد الانتظار' | 'معتمدة' | 'مرفوضة' | 'مكتملة';
}

interface AppContextType {
  currentUser: User | null;
  login: (user: User) => void;
  logout: () => void;
  
  employees: Employee[];
  addEmployee: (emp: Omit<Employee, 'id'>) => void;
  addEmployees: (emps: Omit<Employee, 'id'>[]) => void;
  updateEmployee: (id: string, emp: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;

  departments: Department[];
  addDepartment: (dept: Omit<Department, 'id'>) => void;
  updateDepartment: (id: string, dept: Partial<Department>) => void;
  deleteDepartment: (id: string) => void;
  
  performanceReviews: PerformanceReview[];
  addReview: (review: Omit<PerformanceReview, 'id'>) => void;
  updateReview: (id: string, review: Partial<PerformanceReview>) => void;
  deleteReview: (id: string) => void;
  
  salaryScales: SalaryScale[];
  updateSalaryScale: (id: string, scale: Partial<SalaryScale>) => void;

  attendance: AttendanceRecord[];
  addAttendance: (record: Omit<AttendanceRecord, 'id'>) => void;
  updateAttendance: (id: string, record: Partial<AttendanceRecord>) => void;
  deleteAttendance: (id: string) => void;

  leaveBalances: LeaveBalance[];
  updateLeaveBalance: (employeeId: string, updates: Partial<Omit<LeaveBalance, 'employeeId'>>) => void;

  leaveRequests: LeaveRequest[];
  addLeaveRequest: (req: Omit<LeaveRequest, 'id'>) => void;
  updateLeaveRequest: (id: string, req: Partial<LeaveRequest>) => void;
  deleteLeaveRequest: (id: string) => void;

  courses: TrainingCourse[];
  addCourse: (course: Omit<TrainingCourse, 'id'>) => void;
  updateCourse: (id: string, course: Partial<TrainingCourse>) => void;
  deleteCourse: (id: string) => void;

  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;

  notifications: Notification[];
  addNotification: (notif: Omit<Notification, 'id' | 'date' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;

  theme: 'light' | 'dark';
  toggleTheme: () => void;

  dashboardWidgets: DashboardWidget[];
  updateDashboardWidgets: (widgets: DashboardWidget[]) => void;

  registeredUsers: User[];
  registerUser: (user: Omit<User, 'id'>) => User;
  updateUserRole: (id: string, role: UserRole) => void;
  deleteUser: (id: string) => void;

  onboardingTasks: OnboardingTask[];
  addOnboardingTask: (task: Omit<OnboardingTask, 'id'>) => void;
  updateOnboardingTask: (id: string, task: Partial<OnboardingTask>) => void;
  deleteOnboardingTask: (id: string) => void;
}

export interface DashboardWidget {
  id: string;
  title: string;
  visible: boolean;
  accentColor: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'عالية' | 'متوسطة' | 'منخفضة';
  dueDate: string;
  completed: boolean;
  link?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  date: string;
  read: boolean;
}

export interface OnboardingTask {
  id: string;
  employeeId: string;
  title: string;
  description: string;
  assignedTo: string;
  status: 'قيد الانتظار' | 'قيد التنفيذ' | 'مكتمل';
  dueDate: string;
}

// --- Initial Data ---
const initialLeaveRequests: LeaveRequest[] = [
  { id: 'LR-001', employeeId: 'EMP-001', type: 'إجازة سنوية', startDate: '2023-11-01', endDate: '2023-11-10', days: 10, status: 'معتمدة' },
  { id: 'LR-002', employeeId: 'EMP-002', type: 'إجازة مرضية', startDate: '2023-10-15', endDate: '2023-10-16', days: 2, status: 'مكتملة' },
  { id: 'LR-003', employeeId: 'EMP-003', type: 'إجازة سنوية', startDate: '2023-12-20', endDate: '2023-12-31', days: 12, status: 'قيد الانتظار' },
  { id: 'LR-004', employeeId: 'EMP-004', type: 'إجازة بدون راتب', startDate: '2023-11-05', endDate: '2023-11-07', days: 3, status: 'مرفوضة' },
];

const initialCourses: TrainingCourse[] = [
  { id: 'TRN-1', title: 'مهارات القيادة الفعالة', instructor: 'د. أحمد سالم', startDate: '2025-03-15', endDate: '2025-03-20', status: 'قادم', enrolled: 15, maxCapacity: 20 },
  { id: 'TRN-2', title: 'أساسيات الأمن السيبراني', instructor: 'م. خالد علي', startDate: '2025-02-10', endDate: '2025-02-15', status: 'مكتمل', enrolled: 25, maxCapacity: 30 },
  { id: 'TRN-3', title: 'التواصل الفعال في بيئة العمل', instructor: 'أ. سارة محمد', startDate: '2025-04-01', endDate: '2025-04-05', status: 'مفتوح للتسجيل', enrolled: 8, maxCapacity: 15 },
];

const initialEmployees: Employee[] = [
  { id: 'EMP-001', name: 'أحمد خالد', role: 'مهندس برمجيات أول', department: 'الهندسة', status: 'نشط', joinDate: '2021-03-15', email: 'ahmed.k@company.com', phone: '+966 50 123 4567', nationality: 'سعودي', country: 'السعودية', city: 'الرياض', dob: '1990-05-12', salary: 12000, bankAccount: 'SA12345678901234567890', contractType: 'سنوي', contractEndDate: '2030-01-01', custody: [{ id: 'CUST-1', type: 'لابتوب', description: 'MacBook Pro M2', dateAssigned: '2021-03-16', status: 'active' }, { id: 'CUST-2', type: 'شاشة', description: 'Dell 27 inch', dateAssigned: '2021-03-16', status: 'active' }] },
  { id: 'EMP-002', name: 'سارة العتيبي', role: 'مدير التسويق', department: 'التسويق', status: 'نشط', joinDate: '2020-11-01', email: 'sara.o@company.com', phone: '+966 55 987 6543', nationality: 'سعودية', country: 'السعودية', city: 'جدة', dob: '1988-11-20', salary: 15000, bankAccount: 'SA09876543210987654321', contractType: 'سنوي', contractEndDate: '2026-11-01', custody: [{ id: 'CUST-3', type: 'هاتف ذكي', description: 'iPhone 14 Pro', dateAssigned: '2022-01-10', status: 'active' }] },
  { id: 'EMP-003', name: 'محمد علي', role: 'مسؤول مبيعات', department: 'المبيعات', status: 'في إجازة', joinDate: '2022-01-10', email: 'mohammed.a@company.com', phone: '+966 54 321 0987', nationality: 'مصري', country: 'مصر', city: 'القاهرة', dob: '1992-03-15', salary: 8000, bankAccount: 'SA11223344556677889900', contractType: 'عمالة أجنبية', contractEndDate: '2026-03-10', custody: [{ id: 'CUST-4', type: 'سيارة', description: 'Toyota Camry 2023', dateAssigned: '2022-02-01', status: 'active' }] },
  { id: 'EMP-004', name: 'نورة سعد', role: 'أخصائي موارد بشرية', department: 'الموارد البشرية', status: 'نشط', joinDate: '2023-05-20', email: 'noura.s@company.com', phone: '+966 56 789 0123', nationality: 'سعودية', country: 'السعودية', city: 'الدمام', dob: '1995-07-08', salary: 9000, bankAccount: 'SA55443322110099887766', contractType: 'متعاون', contractEndDate: '2026-05-20', custody: [] },
  { id: 'EMP-005', name: 'عمر يوسف', role: 'محلل مالي', department: 'المالية', status: 'نشط', joinDate: '2019-08-05', email: 'omar.y@company.com', phone: '+966 59 456 7890', nationality: 'أردني', country: 'الأردن', city: 'عمان', dob: '1985-12-01', salary: 14000, bankAccount: 'SA99887766554433221100', contractType: 'سنوي', contractEndDate: '2030-01-01', custody: [{ id: 'CUST-5', type: 'لابتوب', description: 'ThinkPad T14', dateAssigned: '2019-08-10', status: 'active' }] },
  { id: 'EMP-006', name: 'خالد منصور', role: 'مصمم واجهات', department: 'الهندسة', status: 'مستقيل', joinDate: '2022-05-10', email: 'khaled.m@company.com', phone: '+966 51 222 3333', nationality: 'سعودي', country: 'السعودية', city: 'الرياض', dob: '1993-09-15', salary: 11000, bankAccount: 'SA22334455667788990011', contractType: 'سنوي', contractEndDate: '2024-05-10', custody: [{ id: 'CUST-6', type: 'لابتوب', description: 'MacBook Pro M1', dateAssigned: '2022-05-12', status: 'returned' }] },
];

const initialDepartments: Department[] = [
  { id: 'DEP-1', name: 'الهندسة', managerId: 'EMP-001' },
  { id: 'DEP-2', name: 'التسويق', managerId: 'EMP-002' },
  { id: 'DEP-3', name: 'المبيعات' },
  { id: 'DEP-4', name: 'الموارد البشرية' },
  { id: 'DEP-5', name: 'المالية' },
];

const initialLeaveBalances: LeaveBalance[] = [
  { employeeId: 'EMP-001', annual: 15, sick: 10, unpaid: 0 },
  { employeeId: 'EMP-002', annual: 22, sick: 14, unpaid: 0 },
  { employeeId: 'EMP-003', annual: 8, sick: 5, unpaid: 3 },
  { employeeId: 'EMP-004', annual: 18, sick: 12, unpaid: 0 },
  { employeeId: 'EMP-005', annual: 30, sick: 15, unpaid: 0 },
];

const initialReviews: PerformanceReview[] = [
  { id: 'REV-1', employeeId: 'EMP-001', year: '2025', quarter: 'Q4', rating: 'ممتاز', score: 95, comments: 'أداء استثنائي.' },
  { id: 'REV-2', employeeId: 'EMP-002', year: '2025', quarter: 'Q4', rating: 'جيد جداً', score: 88, comments: 'تطور ملحوظ.' },
];

const initialScales: SalaryScale[] = [
  { id: 'SCL-1', role: 'مهندس برمجيات أول', minSalary: 10000, maxSalary: 18000, baseSalary: 12000 },
  { id: 'SCL-2', role: 'مدير التسويق', minSalary: 12000, maxSalary: 22000, baseSalary: 15000 },
  { id: 'SCL-3', role: 'مسؤول مبيعات', minSalary: 5000, maxSalary: 12000, baseSalary: 8000 },
];

const initialDashboardWidgets: DashboardWidget[] = [
  { id: 'alerts', title: 'التنبيهات وتوصيات الذكاء الاصطناعي', visible: true, accentColor: 'amber' },
  { id: 'kpis', title: 'مؤشرات الأداء الرئيسية (KPIs)', visible: true, accentColor: 'indigo' },
  { id: 'tasks', title: 'المهام المعلقة', visible: true, accentColor: 'indigo' },
  { id: 'turnover', title: 'معدل الدوران السنوي', visible: true, accentColor: 'red' },
  { id: 'departments', title: 'توزيع الموظفين حسب الإدارة', visible: true, accentColor: 'emerald' },
  { id: 'nationalities', title: 'توزيع الجنسيات', visible: true, accentColor: 'blue' },
  { id: 'performance', title: 'توزيع الأداء', visible: true, accentColor: 'violet' },
];

const initialTasks: Task[] = [
  { id: 'T-1', title: 'مراجعة قائمة الموظفين وتحديث الحالات', description: 'يرجى مراجعة قائمة الموظفين الحالية وتحديث حالاتهم لضمان دقة التقارير.', priority: 'عالية', dueDate: '2025-03-01', completed: false, link: '/employees' },
  { id: 'T-2', title: 'اعتماد طلبات الإجازة المعلقة', description: 'يوجد طلبات إجازة بانتظار موافقة مدير الموارد البشرية.', priority: 'متوسطة', dueDate: '2025-03-02', completed: false, link: '/leave' },
  { id: 'T-3', title: 'إكمال تقييم الأداء للربع الأول', description: 'تذكير لجميع مديري الأقسام بإكمال نماذج تقييم الأداء لفرقهم.', priority: 'عالية', dueDate: '2025-03-05', completed: false, link: '/performance' },
];

const initialNotifications: Notification[] = [
  { id: 'N-1', title: 'طلب إجازة جديد', message: 'قام أحمد خالد بتقديم طلب إجازة سنوية.', type: 'info', date: new Date().toISOString(), read: false },
  { id: 'N-2', title: 'عقد ينتهي قريباً', message: 'عقد الموظفة سارة العتيبي ينتهي خلال 30 يوماً.', type: 'warning', date: new Date().toISOString(), read: false },
];

const initialOnboardingTasks: OnboardingTask[] = [
  { id: 'OB-1', employeeId: 'EMP-001', title: 'إعداد البريد الإلكتروني', description: 'إنشاء حساب البريد الإلكتروني الرسمي للموظف', assignedTo: 'تقنية المعلومات', status: 'مكتمل', dueDate: '2023-01-15' },
  { id: 'OB-2', employeeId: 'EMP-001', title: 'تسليم جهاز الحاسب', description: 'تجهيز وتسليم اللابتوب وملحقاته', assignedTo: 'تقنية المعلومات', status: 'مكتمل', dueDate: '2023-01-15' },
  { id: 'OB-3', employeeId: 'EMP-002', title: 'توقيع العقد', description: 'توقيع عقد العمل النهائي واستلام نسخة منه', assignedTo: 'الموارد البشرية', status: 'مكتمل', dueDate: '2023-03-01' },
];

const initialAttendance: AttendanceRecord[] = [
  { id: 'A-1', employeeId: 'EMP-001', date: new Date().toISOString().split('T')[0], status: 'حاضر', checkIn: '08:00', checkOut: '17:00' },
  { id: 'A-2', employeeId: 'EMP-002', date: new Date().toISOString().split('T')[0], status: 'حاضر', checkIn: '08:15', checkOut: '17:15' },
  { id: 'A-3', employeeId: 'EMP-004', date: new Date().toISOString().split('T')[0], status: 'حاضر', checkIn: '08:30', checkOut: '17:30' },
  { id: 'A-4', employeeId: 'EMP-005', date: new Date().toISOString().split('T')[0], status: 'متأخر', checkIn: '09:30', checkOut: '18:30' },
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Helper to load from localStorage
  const loadFromStorage = (key: string, defaultValue: any) => {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  };

  const [employees, setEmployees] = useState<Employee[]>(() => loadFromStorage('hr_employees', initialEmployees));
  const [performanceReviews, setPerformanceReviews] = useState<PerformanceReview[]>(() => loadFromStorage('hr_reviews', initialReviews));
  const [salaryScales, setSalaryScales] = useState<SalaryScale[]>(() => loadFromStorage('hr_scales', initialScales));
  const [departments, setDepartments] = useState<Department[]>(() => loadFromStorage('hr_departments', initialDepartments));
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => loadFromStorage('hr_attendance', initialAttendance));
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>(() => loadFromStorage('hr_leave_balances', initialLeaveBalances));
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(() => loadFromStorage('hr_leave_requests', initialLeaveRequests));
  const [courses, setCourses] = useState<TrainingCourse[]>(() => loadFromStorage('hr_courses', initialCourses));
  const [dashboardWidgets, setDashboardWidgets] = useState<DashboardWidget[]>(() => loadFromStorage('hr_dashboard_widgets', initialDashboardWidgets));
  const [tasks, setTasks] = useState<Task[]>(() => loadFromStorage('hr_tasks', initialTasks));
  const [onboardingTasks, setOnboardingTasks] = useState<OnboardingTask[]>(() => loadFromStorage('hr_onboarding_tasks', initialOnboardingTasks));
  const [notifications, setNotifications] = useState<Notification[]>(() => loadFromStorage('hr_notifications', initialNotifications));
  const [registeredUsers, setRegisteredUsers] = useState<User[]>(() => loadFromStorage('hr_registered_users', []));
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const stored = localStorage.getItem('hr_theme');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        return 'light';
      }
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Persistence effects
  useEffect(() => { localStorage.setItem('hr_theme', JSON.stringify(theme)); }, [theme]);
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);
  useEffect(() => { localStorage.setItem('hr_employees', JSON.stringify(employees)); }, [employees]);
  useEffect(() => { localStorage.setItem('hr_reviews', JSON.stringify(performanceReviews)); }, [performanceReviews]);
  useEffect(() => { localStorage.setItem('hr_scales', JSON.stringify(salaryScales)); }, [salaryScales]);
  useEffect(() => { localStorage.setItem('hr_departments', JSON.stringify(departments)); }, [departments]);
  useEffect(() => { localStorage.setItem('hr_attendance', JSON.stringify(attendance)); }, [attendance]);
  useEffect(() => { localStorage.setItem('hr_leave_balances', JSON.stringify(leaveBalances)); }, [leaveBalances]);
  useEffect(() => { localStorage.setItem('hr_leave_requests', JSON.stringify(leaveRequests)); }, [leaveRequests]);
  useEffect(() => { localStorage.setItem('hr_courses', JSON.stringify(courses)); }, [courses]);
  useEffect(() => { localStorage.setItem('hr_dashboard_widgets', JSON.stringify(dashboardWidgets)); }, [dashboardWidgets]);
  useEffect(() => { localStorage.setItem('hr_tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('hr_onboarding_tasks', JSON.stringify(onboardingTasks)); }, [onboardingTasks]);
  useEffect(() => { localStorage.setItem('hr_notifications', JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem('hr_registered_users', JSON.stringify(registeredUsers)); }, [registeredUsers]);

  // Check local storage for user on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('hr_user');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('hr_user', JSON.stringify(user));
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('hr_user');
  };

  const addEmployee = (emp: Omit<Employee, 'id'>) => {
    const newId = `EMP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setEmployees([{ ...emp, id: newId }, ...employees]);
    // Initialize leave balance for new employee
    setLeaveBalances([...leaveBalances, { employeeId: newId, annual: 30, sick: 15, unpaid: 0 }]);
  };

  const addEmployees = (emps: Omit<Employee, 'id'>[]) => {
    const newLeaveBalances: LeaveBalance[] = [];
    const newEmployees = emps.map((emp, index) => {
      const newId = `EMP-${Date.now()}-${index}-${Math.floor(Math.random() * 1000)}`;
      newLeaveBalances.push({ employeeId: newId, annual: 30, sick: 15, unpaid: 0 });
      return { ...emp, id: newId };
    });
    setEmployees([...newEmployees, ...employees]);
    setLeaveBalances([...newLeaveBalances, ...leaveBalances]);
  };

  const updateEmployee = (id: string, updatedData: Partial<Employee>) => {
    setEmployees(employees.map(emp => emp.id === id ? { ...emp, ...updatedData } : emp));
  };

  const deleteEmployee = (id: string) => {
    setEmployees(employees.filter(emp => emp.id !== id));
    setLeaveBalances(leaveBalances.filter(bal => bal.employeeId !== id));
  };

  const addDepartment = (dept: Omit<Department, 'id'>) => {
    const newId = `DEP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setDepartments([...departments, { ...dept, id: newId }]);
  };

  const updateDepartment = (id: string, dept: Partial<Department>) => {
    setDepartments(departments.map(d => d.id === id ? { ...d, ...dept } : d));
  };

  const deleteDepartment = (id: string) => {
    setDepartments(departments.filter(d => d.id !== id));
  };

  const addReview = (review: Omit<PerformanceReview, 'id'>) => {
    const newId = `REV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setPerformanceReviews([{ ...review, id: newId }, ...performanceReviews]);
  };

  const updateReview = (id: string, review: Partial<PerformanceReview>) => {
    setPerformanceReviews(performanceReviews.map(r => r.id === id ? { ...r, ...review } : r));
  };

  const deleteReview = (id: string) => {
    setPerformanceReviews(performanceReviews.filter(r => r.id !== id));
  };

  const updateSalaryScale = (id: string, scale: Partial<SalaryScale>) => {
    setSalaryScales(salaryScales.map(s => s.id === id ? { ...s, ...scale } : s));
  };

  const addAttendance = (record: Omit<AttendanceRecord, 'id'>) => {
    const newId = `ATT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setAttendance([{ ...record, id: newId }, ...attendance]);
  };

  const updateAttendance = (id: string, record: Partial<AttendanceRecord>) => {
    setAttendance(attendance.map(a => a.id === id ? { ...a, ...record } : a));
  };

  const deleteAttendance = (id: string) => {
    setAttendance(attendance.filter(a => a.id !== id));
  };

  const updateLeaveBalance = (employeeId: string, updates: Partial<Omit<LeaveBalance, 'employeeId'>>) => {
    setLeaveBalances(leaveBalances.map(bal => 
      bal.employeeId === employeeId ? { ...bal, ...updates } : bal
    ));
  };

  const addLeaveRequest = (req: Omit<LeaveRequest, 'id'>) => {
    const newId = `LR-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setLeaveRequests([{ ...req, id: newId }, ...leaveRequests]);
  };

  const updateLeaveRequest = (id: string, req: Partial<LeaveRequest>) => {
    setLeaveRequests(leaveRequests.map(r => r.id === id ? { ...r, ...req } : r));
  };

  const deleteLeaveRequest = (id: string) => {
    setLeaveRequests(leaveRequests.filter(r => r.id !== id));
  };

  const addCourse = (course: Omit<TrainingCourse, 'id'>) => {
    const newId = `TRN-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setCourses([{ ...course, id: newId }, ...courses]);
  };

  const updateCourse = (id: string, course: Partial<TrainingCourse>) => {
    setCourses(courses.map(c => c.id === id ? { ...c, ...course } : c));
  };

  const deleteCourse = (id: string) => {
    setCourses(courses.filter(c => c.id !== id));
  };

  const addTask = (task: Omit<Task, 'id' | 'completed'>) => {
    const newId = `T-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setTasks([{ ...task, id: newId, completed: false }, ...tasks]);
  };

  const updateTask = (id: string, task: Partial<Task>) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, ...task } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const addNotification = (notif: Omit<Notification, 'id' | 'date' | 'read'>) => {
    const newId = `N-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setNotifications([{ ...notif, id: newId, date: new Date().toISOString(), read: false }, ...notifications]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const updateDashboardWidgets = (widgets: DashboardWidget[]) => {
    setDashboardWidgets(widgets);
  };

  const registerUser = (user: Omit<User, 'id'>) => {
    const newId = `USR-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newUser: User = { ...user, id: newId };
    setRegisteredUsers([...registeredUsers, newUser]);
    return newUser;
  };

  const updateUserRole = (id: string, role: UserRole) => {
    setRegisteredUsers(registeredUsers.map(u => u.id === id ? { ...u, role } : u));
    // If the updated user is currently logged in, update their session too
    if (currentUser && currentUser.id === id) {
      const updatedUser = { ...currentUser, role };
      setCurrentUser(updatedUser);
      localStorage.setItem('hr_user', JSON.stringify(updatedUser));
    }
  };

  const deleteUser = (id: string) => {
    setRegisteredUsers(registeredUsers.filter(u => u.id !== id));
  };

  const addOnboardingTask = (task: Omit<OnboardingTask, 'id'>) => {
    const newId = `OB-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setOnboardingTasks([{ ...task, id: newId }, ...onboardingTasks]);
  };

  const updateOnboardingTask = (id: string, task: Partial<OnboardingTask>) => {
    setOnboardingTasks(onboardingTasks.map(t => t.id === id ? { ...t, ...task } : t));
  };

  const deleteOnboardingTask = (id: string) => {
    setOnboardingTasks(onboardingTasks.filter(t => t.id !== id));
  };

  return (
    <AppContext.Provider value={{
      currentUser, login, logout,
      employees, addEmployee, addEmployees, updateEmployee, deleteEmployee,
      departments, addDepartment, updateDepartment, deleteDepartment,
      performanceReviews, addReview, updateReview, deleteReview,
      salaryScales, updateSalaryScale,
      attendance, addAttendance, updateAttendance, deleteAttendance,
      leaveBalances, updateLeaveBalance,
      leaveRequests, addLeaveRequest, updateLeaveRequest, deleteLeaveRequest,
      courses, addCourse, updateCourse, deleteCourse,
      theme, toggleTheme,
      dashboardWidgets, updateDashboardWidgets,
      tasks, addTask, updateTask, deleteTask, toggleTask,
      notifications, addNotification, markNotificationRead, clearNotifications,
      registeredUsers, registerUser, updateUserRole, deleteUser,
      onboardingTasks, addOnboardingTask, updateOnboardingTask, deleteOnboardingTask
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
