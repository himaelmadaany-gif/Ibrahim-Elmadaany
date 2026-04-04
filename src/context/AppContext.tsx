import React, { createContext, useContext, useState, useEffect } from 'react';
import { db, auth } from '@/firebase';
import { collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot, getDocs, getDoc, writeBatch, query, where } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';

// --- Types ---
export type UserRole = 'Admin' | 'HR' | 'Manager' | 'Employee' | 'Pending';

export const AVAILABLE_MODULES = [
  { id: 'dashboard', label: 'لوحة القيادة', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'organization', label: 'الهيكل التنظيمي', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'companies', label: 'الشركات التابعة', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'employees', label: 'شؤون الموظفين', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'recruitment', label: 'التوظيف الذكي', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'contracts', label: 'إدارة العقود', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'disciplinary', label: 'المخالفات والجزاءات', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'wellness', label: 'الصحة المهنية', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'records', label: 'الصادر والوارد', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'onboarding', label: 'تهيئة الموظفين', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'attendance', label: 'الحضور والانصراف', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'timesheets', label: 'سجل ساعات العمل', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'leave', label: 'الإجازات', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'performance', label: 'إدارة الأداء', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'training', label: 'التدريب والتطوير', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'templates', label: 'نماذج العمل', actions: ['view', 'add', 'edit', 'delete'] },
  { id: 'settings', label: 'الإعدادات', actions: ['view', 'add', 'edit', 'delete'] },
];

export const getDefaultPermissions = (role: UserRole): string[] => {
  if (role === 'Admin') {
    return AVAILABLE_MODULES.flatMap(m => m.actions.map(a => `${m.id}.${a}`));
  }
  if (role === 'HR' || role === 'Manager') {
    const modules = ['dashboard', 'organization', 'companies', 'employees', 'recruitment', 'contracts', 'disciplinary', 'wellness', 'records', 'onboarding', 'attendance', 'timesheets', 'leave', 'performance', 'training', 'templates'];
    return AVAILABLE_MODULES.filter(m => modules.includes(m.id)).flatMap(m => m.actions.map(a => `${m.id}.${a}`));
  }
  if (role === 'Employee') {
    return [
      'dashboard.view',
      'organization.view',
      'companies.view',
      'attendance.view', 'attendance.add',
      'timesheets.view', 'timesheets.add',
      'leave.view', 'leave.add',
      'performance.view',
      'training.view',
      'templates.view'
    ];
  }
  return [];
};

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  permissions?: string[];
}

export interface CustodyItem {
  id: string;
  type: string;
  description: string;
  dateAssigned: string;
  status: 'active' | 'returned';
}

export interface Company {
  id: string;
  name: string;
  description?: string;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  companyId?: string;
  status: 'نشط' | 'في إجازة' | 'مستقيل';
  joinDate: string;
  email: string;
  phone: string;
  nationality: string;
  country: string;
  city: string;
  dob: string;
  salary?: number;
  bankAccount: string;
  contractType: 'سنوي' | 'متعاون' | 'متعاون مؤقت' | 'عمالة أجنبية' | 'متدرب';
  contractEndDate: string;
  managerId?: string;
  custody?: CustodyItem[];
  overtimeMonthly?: number;
  overtimeYearly?: number;
  stressScore?: number;
  violationsCount?: number;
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
  companyId?: string;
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

export interface DocumentTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  fileData: string; // Base64 encoded file data
  fileName: string;
  uploadDate: string;
  uploadedBy: string;
}

export interface Contract {
  id: string;
  employeeId: string;
  employeeName: string;
  type: string;
  startDate: string;
  endDate: string;
  status: string;
  signed: boolean;
}

export interface Violation {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  type: string;
  points: number;
  status: string;
  impact: string;
}

export interface Job {
  id: string;
  title: string;
  department: string;
  status: string;
  requiredSkills: string[];
}

export interface Candidate {
  id: string;
  jobId: string;
  name: string;
  role: string;
  matchScore: number;
  status: string;
  skills: string[];
  missingSkills: string[];
  aiSummary: string;
  appliedDate?: string;
  resumeUrl?: string;
}

export interface CompanyRecord {
  id: string;
  type: 'incoming' | 'outgoing';
  referenceNumber: string;
  date: string;
  entityName: string;
  subject: string;
  status: 'قيد المعالجة' | 'مكتمل' | 'مؤرشف' | 'ملغى';
  priority: 'عادي' | 'هام' | 'عاجل';
  notes?: string;
  attachments?: string[];
  createdAt: string;
}

export interface Timesheet {
  id: string;
  employeeId: string;
  employeeName: string;
  jobTitle: string;
  month: string; // YYYY-MM
  workingDays: number;
  absenceDays: number;
  holidayDays: number;
  leaveDays: number;
  earlyLeaveHours: number;
  delayHours: number;
  overtimeHours: number;
  netOvertimeHours: number;
  notes?: string;
}

interface AppContextType {
  currentUser: User | null;
  isAuthReady: boolean;
  login: (user: User) => void;
  logout: () => void;
  
  companies: Company[];
  addCompany: (company: Omit<Company, 'id'>) => void;
  updateCompany: (id: string, company: Partial<Company>) => void;
  deleteCompany: (id: string) => void;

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

  templates: DocumentTemplate[];
  addTemplate: (template: Omit<DocumentTemplate, 'id'>) => void;
  deleteTemplate: (id: string) => void;

  contracts: Contract[];
  addContract: (contract: Omit<Contract, 'id'>) => void;
  updateContract: (id: string, contract: Partial<Contract>) => void;
  deleteContract: (id: string) => void;

  violations: Violation[];
  addViolation: (violation: Omit<Violation, 'id'>) => void;
  updateViolation: (id: string, violation: Partial<Violation>) => void;
  deleteViolation: (id: string) => void;

  jobs: Job[];
  addJob: (job: Omit<Job, 'id'>) => void;
  updateJob: (id: string, job: Partial<Job>) => void;
  deleteJob: (id: string) => void;

  candidates: Candidate[];
  addCandidate: (candidate: Omit<Candidate, 'id'>) => void;
  updateCandidate: (id: string, candidate: Partial<Candidate>) => void;
  deleteCandidate: (id: string) => void;

  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;

  notifications: Notification[];
  addNotification: (notifOrMessage: (Omit<Notification, 'id' | 'date' | 'read' | 'userId'> & { userId?: string }) | string, type?: Notification['type']) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;

  theme: 'light' | 'dark';
  toggleTheme: () => void;

  dashboardWidgets: DashboardWidget[];
  updateDashboardWidgets: (widgets: DashboardWidget[]) => void;

  registeredUsers: User[];
  registerUser: (user: Omit<User, 'id'>) => Promise<User>;
  updateUserRole: (id: string, role: UserRole) => void;
  updateUserPermissions: (id: string, permissions: string[]) => void;
  hasPermission: (module: string, action?: 'view' | 'add' | 'edit' | 'delete') => boolean;
  deleteUser: (id: string) => void;

  onboardingTasks: OnboardingTask[];
  addOnboardingTask: (task: Omit<OnboardingTask, 'id'>) => void;
  updateOnboardingTask: (id: string, task: Partial<OnboardingTask>) => void;
  deleteOnboardingTask: (id: string) => void;

  companyRecords: CompanyRecord[];
  addCompanyRecord: (record: Omit<CompanyRecord, 'id' | 'createdAt'>) => void;
  updateCompanyRecord: (id: string, record: Partial<CompanyRecord>) => void;
  deleteCompanyRecord: (id: string) => void;

  timesheets: Timesheet[];
  addTimesheet: (timesheet: Omit<Timesheet, 'id'>) => void;
  updateTimesheet: (id: string, timesheet: Partial<Timesheet>) => void;
  deleteTimesheet: (id: string) => void;
}

export interface DashboardWidget {
  id: string;
  title: string;
  visible: boolean;
  accentColor: string;
}

export interface Task {
  id: string;
  userId: string; // The user who assigned the task
  assignedTo: string; // The user assigned to the task
  title: string;
  description: string;
  priority: 'عالية' | 'متوسطة' | 'منخفضة';
  dueDate: string;
  completed: boolean;
  link?: string;
}

export interface Notification {
  id: string;
  userId: string;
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
const initialLeaveRequests: LeaveRequest[] = [];
const initialCourses: TrainingCourse[] = [];

const initialEmployees: Employee[] = [];
const initialDepartments: Department[] = [];
const initialLeaveBalances: LeaveBalance[] = [];
const initialReviews: PerformanceReview[] = [];
const initialScales: SalaryScale[] = [];
const initialDashboardWidgets: DashboardWidget[] = [
  { id: 'alerts', title: 'التنبيهات وتوصيات الذكاء الاصطناعي', visible: true, accentColor: 'amber' },
  { id: 'kpis', title: 'مؤشرات الأداء الرئيسية (KPIs)', visible: true, accentColor: 'indigo' },
  { id: 'companies', title: 'الشركات التابعة', visible: true, accentColor: 'violet' },
  { id: 'tasks', title: 'المهام المعلقة', visible: true, accentColor: 'indigo' },
  { id: 'turnover', title: 'معدل الدوران السنوي', visible: true, accentColor: 'red' },
  { id: 'departments', title: 'توزيع الموظفين حسب الإدارة', visible: true, accentColor: 'emerald' },
  { id: 'nationalities', title: 'توزيع الجنسيات', visible: true, accentColor: 'blue' },
  { id: 'performance', title: 'توزيع الأداء', visible: true, accentColor: 'violet' },
  { id: 'monthlyReport', title: 'التقرير الشهري', visible: true, accentColor: 'teal' },
  { id: 'overtime', title: 'تحليل الساعات الإضافية', visible: true, accentColor: 'orange' },
];
const initialTasks: Task[] = [];
const initialNotifications: Notification[] = [];
const initialOnboardingTasks: OnboardingTask[] = [];
const initialAttendance: AttendanceRecord[] = [];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  
  // Helper to load from localStorage for theme and widgets (local preferences)
  const loadFromStorage = (key: string, defaultValue: any) => {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  };

  const [companies, setCompanies] = useState<Company[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [performanceReviews, setPerformanceReviews] = useState<PerformanceReview[]>([]);
  const [salaryScales, setSalaryScales] = useState<SalaryScale[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [courses, setCourses] = useState<TrainingCourse[]>([]);
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [dashboardWidgets, setDashboardWidgets] = useState<DashboardWidget[]>(() => {
    const stored = loadFromStorage('hr_dashboard_widgets', initialDashboardWidgets);
    // Merge stored widgets with initial widgets to ensure new widgets are included
    const merged = [...stored];
    initialDashboardWidgets.forEach(initialWidget => {
      if (!merged.find(w => w.id === initialWidget.id)) {
        merged.push(initialWidget);
      }
    });
    return merged;
  });
  const [tasks, setTasks] = useState<Task[]>([]);
  const [onboardingTasks, setOnboardingTasks] = useState<OnboardingTask[]>([]);
  const [companyRecords, setCompanyRecords] = useState<CompanyRecord[]>([]);
  const [timesheets, setTimesheets] = useState<Timesheet[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<User[]>([]);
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

  // Persistence effects for local preferences
  useEffect(() => { localStorage.setItem('hr_theme', JSON.stringify(theme)); }, [theme]);
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);
  useEffect(() => { localStorage.setItem('hr_dashboard_widgets', JSON.stringify(dashboardWidgets)); }, [dashboardWidgets]);

  // Firebase Auth State
  useEffect(() => {
    let unsubUserDoc: (() => void) | undefined;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          unsubUserDoc = onSnapshot(doc(db, 'users', user.uid), (userDoc) => {
            if (userDoc.exists()) {
              const userData = userDoc.data() as User;
              setCurrentUser(userData);
              localStorage.setItem('hr_user', JSON.stringify(userData));
            }
            setIsAuthReady(true);
          }, (error) => {
            console.error("Error fetching user data:", error);
            setIsAuthReady(true);
          });
        } catch (error) {
          console.error("Error setting up user snapshot:", error);
          setIsAuthReady(true);
        }
      } else {
        if (unsubUserDoc) unsubUserDoc();
        setCurrentUser(null);
        localStorage.removeItem('hr_user');
        setIsAuthReady(true);
      }
    });
    return () => {
      unsubscribe();
      if (unsubUserDoc) unsubUserDoc();
    };
  }, []);

  // Firebase Realtime Subscriptions
  useEffect(() => {
    if (!isAuthReady || !currentUser || currentUser.role === 'Pending') return;

    const unsubs: (() => void)[] = [];

    if (hasPermission('employees')) {
      unsubs.push(onSnapshot(collection(db, 'employees'), (snapshot) => {
        setEmployees(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Employee)));
      }));
      unsubs.push(onSnapshot(collection(db, 'salaryScales'), (snapshot) => {
        setSalaryScales(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as SalaryScale)));
      }));
    }

    if (hasPermission('performance')) {
      unsubs.push(onSnapshot(collection(db, 'performanceReviews'), (snapshot) => {
        setPerformanceReviews(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as PerformanceReview)));
      }));
    }

    if (hasPermission('companies')) {
      unsubs.push(onSnapshot(collection(db, 'companies'), (snapshot) => {
        setCompanies(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Company)));
      }));
    }

    if (hasPermission('organization')) {
      unsubs.push(onSnapshot(collection(db, 'departments'), (snapshot) => {
        setDepartments(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Department)));
      }));
    }

    if (hasPermission('attendance')) {
      unsubs.push(onSnapshot(collection(db, 'attendance'), (snapshot) => {
        setAttendance(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as AttendanceRecord)));
      }));
    }

    if (hasPermission('leave')) {
      unsubs.push(onSnapshot(collection(db, 'leaveBalances'), (snapshot) => {
        setLeaveBalances(snapshot.docs.map(doc => ({ ...doc.data(), employeeId: doc.id } as unknown as LeaveBalance)));
      }));
      unsubs.push(onSnapshot(collection(db, 'leaveRequests'), (snapshot) => {
        setLeaveRequests(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as LeaveRequest)));
      }));
    }

    if (hasPermission('training')) {
      unsubs.push(onSnapshot(collection(db, 'courses'), (snapshot) => {
        setCourses(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as TrainingCourse)));
      }));
    }

    if (hasPermission('templates')) {
      unsubs.push(onSnapshot(collection(db, 'templates'), (snapshot) => {
        setTemplates(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as DocumentTemplate)));
      }));
    }

    if (hasPermission('onboarding')) {
      unsubs.push(onSnapshot(collection(db, 'onboardingTasks'), (snapshot) => {
        setOnboardingTasks(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as OnboardingTask)));
      }));
    }

    if (hasPermission('records')) {
      unsubs.push(onSnapshot(collection(db, 'companyRecords'), (snapshot) => {
        setCompanyRecords(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as CompanyRecord)));
      }));
    }

    if (hasPermission('timesheets')) {
      unsubs.push(onSnapshot(collection(db, 'timesheets'), (snapshot) => {
        setTimesheets(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Timesheet)));
      }));
    }

    if (hasPermission('contracts')) {
      unsubs.push(onSnapshot(collection(db, 'contracts'), (snapshot) => {
        setContracts(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Contract)));
      }));
    }

    if (hasPermission('disciplinary')) {
      unsubs.push(onSnapshot(collection(db, 'violations'), (snapshot) => {
        setViolations(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Violation)));
      }));
    }

    if (hasPermission('recruitment')) {
      unsubs.push(onSnapshot(collection(db, 'jobs'), (snapshot) => {
        setJobs(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Job)));
      }));
      unsubs.push(onSnapshot(collection(db, 'candidates'), (snapshot) => {
        setCandidates(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Candidate)));
      }));
    }

    // Always subscribe to tasks and users for approved users
    unsubs.push(onSnapshot(collection(db, 'tasks'), (snapshot) => {
      setTasks(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Task)));
    }));
    
    // Subscribe to notifications for the current user
    const notificationsQuery = query(
      collection(db, 'notifications'), 
      where('userId', '==', currentUser.id)
    );
    unsubs.push(onSnapshot(notificationsQuery, (snapshot) => {
      setNotifications(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Notification)));
    }));

    unsubs.push(onSnapshot(collection(db, 'users'), (snapshot) => {
      setRegisteredUsers(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as User)));
    }));

    return () => {
      unsubs.forEach(unsub => unsub());
    };
  }, [isAuthReady, currentUser]);

  // Check local storage for user on mount (fallback for initial load)
  useEffect(() => {
    const storedUser = localStorage.getItem('hr_user');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('hr_user', JSON.stringify(user));
    // Save to Firestore
    setDoc(doc(db, 'users', user.id), user, { merge: true });
  };

  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
    localStorage.removeItem('hr_user');
  };

  const addCompany = async (company: Omit<Company, 'id'>) => {
    const newId = `C-${Date.now()}`;
    await setDoc(doc(db, 'companies', newId), { ...company, id: newId });
  };

  const updateCompany = async (id: string, updates: Partial<Company>) => {
    await updateDoc(doc(db, 'companies', id), updates);
  };

  const deleteCompany = async (id: string) => {
    await deleteDoc(doc(db, 'companies', id));
  };

  const addEmployee = async (emp: Omit<Employee, 'id'>) => {
    const newId = `EMP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'employees', newId), { ...emp, id: newId });
    await setDoc(doc(db, 'leaveBalances', newId), { employeeId: newId, annual: 30, sick: 15, unpaid: 0 });
    
    // Notify HR/Admins about new employee
    const admins = registeredUsers.filter(u => u.role === 'Admin' || u.role === 'HR');
    for (const admin of admins) {
      await addNotification({
        userId: admin.id,
        title: 'موظف جديد',
        message: `تمت إضافة موظف جديد: ${emp.name} في إدارة ${emp.department}`,
        type: 'success'
      });
    }
  };

  const addEmployees = async (emps: Omit<Employee, 'id'>[]) => {
    const batch = writeBatch(db);
    emps.forEach((emp, index) => {
      const newId = `EMP-${Date.now()}-${index}-${Math.floor(Math.random() * 1000)}`;
      batch.set(doc(db, 'employees', newId), { ...emp, id: newId });
      batch.set(doc(db, 'leaveBalances', newId), { employeeId: newId, annual: 30, sick: 15, unpaid: 0 });
    });
    await batch.commit();
  };

  const updateEmployee = async (id: string, updatedData: Partial<Employee>) => {
    await updateDoc(doc(db, 'employees', id), updatedData);
  };

  const deleteEmployee = async (id: string) => {
    await deleteDoc(doc(db, 'employees', id));
    await deleteDoc(doc(db, 'leaveBalances', id));
  };

  const addDepartment = async (dept: Omit<Department, 'id'>) => {
    const newId = `DEP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'departments', newId), { ...dept, id: newId });
  };

  const updateDepartment = async (id: string, dept: Partial<Department>) => {
    await updateDoc(doc(db, 'departments', id), dept);
  };

  const deleteDepartment = async (id: string) => {
    await deleteDoc(doc(db, 'departments', id));
  };

  const addReview = async (review: Omit<PerformanceReview, 'id'>) => {
    const newId = `REV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'performanceReviews', newId), { ...review, id: newId });
    
    // Notify employee about performance review
    const employee = employees.find(e => e.id === review.employeeId);
    if (employee) {
      const user = registeredUsers.find(u => u.email === employee.email);
      if (user) {
        await addNotification({
          userId: user.id,
          title: 'تقييم أداء جديد',
          message: `تم إصدار تقييم أداء جديد لك لعام ${review.year} الربع ${review.quarter}`,
          type: 'info'
        });
      }
    }
  };

  const updateReview = async (id: string, review: Partial<PerformanceReview>) => {
    await updateDoc(doc(db, 'performanceReviews', id), review);
  };

  const deleteReview = async (id: string) => {
    await deleteDoc(doc(db, 'performanceReviews', id));
  };

  const updateSalaryScale = async (id: string, scale: Partial<SalaryScale>) => {
    await updateDoc(doc(db, 'salaryScales', id), scale);
  };

  const addAttendance = async (record: Omit<AttendanceRecord, 'id'>) => {
    const newId = `ATT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'attendance', newId), { ...record, id: newId });
  };

  const updateAttendance = async (id: string, record: Partial<AttendanceRecord>) => {
    await updateDoc(doc(db, 'attendance', id), record);
  };

  const deleteAttendance = async (id: string) => {
    await deleteDoc(doc(db, 'attendance', id));
  };

  const updateLeaveBalance = async (employeeId: string, updates: Partial<Omit<LeaveBalance, 'employeeId'>>) => {
    await updateDoc(doc(db, 'leaveBalances', employeeId), updates);
  };

  const addLeaveRequest = async (req: Omit<LeaveRequest, 'id'>) => {
    const newId = `LR-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'leaveRequests', newId), { ...req, id: newId });
    
    // Notify HR/Admins about new leave request
    const admins = registeredUsers.filter(u => u.role === 'Admin' || u.role === 'HR');
    const employee = employees.find(e => e.id === req.employeeId);
    
    for (const admin of admins) {
      await addNotification({
        userId: admin.id,
        title: 'طلب إجازة جديد',
        message: `قدم الموظف ${employee?.name || req.employeeId} طلب إجازة جديد (${req.type})`,
        type: 'info'
      });
    }
  };

  const updateLeaveRequest = async (id: string, req: Partial<LeaveRequest>) => {
    const oldReq = leaveRequests.find(r => r.id === id);
    await updateDoc(doc(db, 'leaveRequests', id), req);
    
    // Notify employee if status changed
    if (req.status && oldReq && req.status !== oldReq.status) {
      const user = registeredUsers.find(u => u.email === employees.find(e => e.id === oldReq.employeeId)?.email);
      if (user) {
        await addNotification({
          userId: user.id,
          title: 'تحديث حالة طلب الإجازة',
          message: `تم ${req.status} طلب الإجازة الخاص بك (${oldReq.type})`,
          type: req.status === 'معتمدة' ? 'success' : req.status === 'مرفوضة' ? 'error' : 'info'
        });
      }
    }
  };

  const deleteLeaveRequest = async (id: string) => {
    await deleteDoc(doc(db, 'leaveRequests', id));
  };

  const addCourse = async (course: Omit<TrainingCourse, 'id'>) => {
    const newId = `TRN-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'courses', newId), { ...course, id: newId });
  };

  const updateCourse = async (id: string, course: Partial<TrainingCourse>) => {
    await updateDoc(doc(db, 'courses', id), course);
  };

  const deleteCourse = async (id: string) => {
    await deleteDoc(doc(db, 'courses', id));
  };

  const addTemplate = async (template: Omit<DocumentTemplate, 'id'>) => {
    const newId = `TPL-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'templates', newId), { ...template, id: newId });
  };

  const deleteTemplate = async (id: string) => {
    await deleteDoc(doc(db, 'templates', id));
  };

  const addContract = async (contract: Omit<Contract, 'id'>) => {
    const newId = `C-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'contracts', newId), { ...contract, id: newId });
    
    // Notify employee about new contract
    const employee = employees.find(e => e.id === contract.employeeId);
    if (employee) {
      const user = registeredUsers.find(u => u.email === employee.email);
      if (user) {
        await addNotification({
          userId: user.id,
          title: 'عقد جديد',
          message: `تم إصدار عقد جديد لك من نوع ${contract.type}`,
          type: 'info'
        });
      }
    }
  };

  const updateContract = async (id: string, contract: Partial<Contract>) => {
    await updateDoc(doc(db, 'contracts', id), contract);
  };

  const deleteContract = async (id: string) => {
    await deleteDoc(doc(db, 'contracts', id));
  };

  const addViolation = async (violation: Omit<Violation, 'id'>) => {
    const newId = `V-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'violations', newId), { ...violation, id: newId });
    
    // Notify employee about violation
    const employee = employees.find(e => e.id === violation.employeeId);
    if (employee) {
      const user = registeredUsers.find(u => u.email === employee.email);
      if (user) {
        await addNotification({
          userId: user.id,
          title: 'مخالفة جديدة',
          message: `تم تسجيل مخالفة جديدة بحقك: ${violation.type}`,
          type: 'error'
        });
      }
    }
  };

  const updateViolation = async (id: string, violation: Partial<Violation>) => {
    await updateDoc(doc(db, 'violations', id), violation);
  };

  const deleteViolation = async (id: string) => {
    await deleteDoc(doc(db, 'violations', id));
  };

  const addJob = async (job: Omit<Job, 'id'>) => {
    const newId = `J-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'jobs', newId), { ...job, id: newId });
  };

  const updateJob = async (id: string, job: Partial<Job>) => {
    await updateDoc(doc(db, 'jobs', id), job);
  };

  const deleteJob = async (id: string) => {
    await deleteDoc(doc(db, 'jobs', id));
  };

  const addCandidate = async (candidate: Omit<Candidate, 'id'>) => {
    const newId = `CAN-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'candidates', newId), { ...candidate, id: newId });
  };

  const updateCandidate = async (id: string, candidate: Partial<Candidate>) => {
    await updateDoc(doc(db, 'candidates', id), candidate);
  };

  const deleteCandidate = async (id: string) => {
    await deleteDoc(doc(db, 'candidates', id));
  };

  const addTask = async (task: Omit<Task, 'id' | 'completed'>) => {
    const newId = `T-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'tasks', newId), { ...task, id: newId, completed: false });
    
    // Notify assigned user
    await addNotification({
      userId: task.assignedTo,
      title: 'مهمة جديدة مسندة إليك',
      message: `تم إسناد مهمة جديدة لك: ${task.title}`,
      type: 'info'
    });
  };

  const updateTask = async (id: string, task: Partial<Task>) => {
    await updateDoc(doc(db, 'tasks', id), task);
  };

  const deleteTask = async (id: string) => {
    await deleteDoc(doc(db, 'tasks', id));
  };

  const toggleTask = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      const newStatus = !task.completed;
      await updateDoc(doc(db, 'tasks', id), { completed: newStatus });
      
      // Notify assigner if someone else completed the task
      if (newStatus && task.userId !== task.assignedTo) {
        await addNotification({
          userId: task.userId,
          title: 'اكتملت المهمة',
          message: `أكمل الموظف المهمة المسندة إليه: ${task.title}`,
          type: 'success'
        });
      }
    }
  };

  const addNotification = async (notifOrMessage: (Omit<Notification, 'id' | 'date' | 'read' | 'userId'> & { userId?: string }) | string, type?: Notification['type']) => {
    let notif: Omit<Notification, 'id' | 'date' | 'read' | 'userId'> & { userId?: string };
    
    if (typeof notifOrMessage === 'string') {
      notif = {
        title: type === 'success' ? 'نجاح' : type === 'error' ? 'خطأ' : type === 'warning' ? 'تنبيه' : 'معلومة',
        message: notifOrMessage,
        type: type || 'info'
      };
    } else {
      notif = notifOrMessage;
    }
    
    const userId = notif.userId || currentUser?.id;
    if (!userId) return;
    
    const newId = `N-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'notifications', newId), { 
      ...notif, 
      userId,
      id: newId, 
      date: new Date().toISOString(), 
      read: false 
    });
  };

  const markNotificationRead = async (id: string) => {
    await updateDoc(doc(db, 'notifications', id), { read: true });
  };

  const clearNotifications = async () => {
    const batch = writeBatch(db);
    notifications.forEach(n => {
      batch.delete(doc(db, 'notifications', n.id));
    });
    await batch.commit();
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const updateDashboardWidgets = (widgets: DashboardWidget[]) => {
    setDashboardWidgets(widgets);
  };

  const registerUser = async (user: Omit<User, 'id'>) => {
    const newId = `USR-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newUser: User = { ...user, id: newId };
    await setDoc(doc(db, 'users', newId), newUser);
    return newUser;
  };

  const updateUserRole = async (id: string, role: UserRole) => {
    await updateDoc(doc(db, 'users', id), { role });
    // If the updated user is currently logged in, update their session too
    if (currentUser && currentUser.id === id) {
      const updatedUser = { ...currentUser, role };
      setCurrentUser(updatedUser);
      localStorage.setItem('hr_user', JSON.stringify(updatedUser));
    }
  };

  const updateUserPermissions = async (id: string, permissions: string[]) => {
    await updateDoc(doc(db, 'users', id), { permissions });
    if (currentUser && currentUser.id === id) {
      const updatedUser = { ...currentUser, permissions };
      setCurrentUser(updatedUser);
      localStorage.setItem('hr_user', JSON.stringify(updatedUser));
    }
  };

  const hasPermission = (module: string, action: 'view' | 'add' | 'edit' | 'delete' = 'view') => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin') return true;
    
    const permString = `${module}.${action}`;
    
    if (currentUser.permissions) {
      return currentUser.permissions.includes(permString) || (action === 'view' && currentUser.permissions.includes(module));
    }
    
    const defaultPerms = getDefaultPermissions(currentUser.role);
    return defaultPerms.includes(permString);
  };

  const deleteUser = async (id: string) => {
    await deleteDoc(doc(db, 'users', id));
  };

  const addOnboardingTask = async (task: Omit<OnboardingTask, 'id'>) => {
    const newId = `OB-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'onboardingTasks', newId), { ...task, id: newId });
  };

  const updateOnboardingTask = async (id: string, task: Partial<OnboardingTask>) => {
    await updateDoc(doc(db, 'onboardingTasks', id), task);
  };

  const deleteOnboardingTask = async (id: string) => {
    await deleteDoc(doc(db, 'onboardingTasks', id));
  };

  const addCompanyRecord = async (record: Omit<CompanyRecord, 'id' | 'createdAt'>) => {
    const newId = `REC-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'companyRecords', newId), { ...record, id: newId, createdAt: new Date().toISOString() });
  };

  const updateCompanyRecord = async (id: string, record: Partial<CompanyRecord>) => {
    await updateDoc(doc(db, 'companyRecords', id), record);
  };

  const deleteCompanyRecord = async (id: string) => {
    await deleteDoc(doc(db, 'companyRecords', id));
  };

  const addTimesheet = async (timesheet: Omit<Timesheet, 'id'>) => {
    const newId = `TS-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await setDoc(doc(db, 'timesheets', newId), { ...timesheet, id: newId });
  };

  const updateTimesheet = async (id: string, timesheet: Partial<Timesheet>) => {
    await updateDoc(doc(db, 'timesheets', id), timesheet);
  };

  const deleteTimesheet = async (id: string) => {
    await deleteDoc(doc(db, 'timesheets', id));
  };

  return (
    <AppContext.Provider value={{
      currentUser, isAuthReady, login, logout,
      companies,
      addCompany,
      updateCompany,
      deleteCompany,
      employees, addEmployee, addEmployees, updateEmployee, deleteEmployee,
      departments, addDepartment, updateDepartment, deleteDepartment,
      performanceReviews, addReview, updateReview, deleteReview,
      salaryScales, updateSalaryScale,
      attendance, addAttendance, updateAttendance, deleteAttendance,
      leaveBalances, updateLeaveBalance,
      leaveRequests, addLeaveRequest, updateLeaveRequest, deleteLeaveRequest,
      courses, addCourse, updateCourse, deleteCourse,
      templates, addTemplate, deleteTemplate,
      contracts, addContract, updateContract, deleteContract,
      violations, addViolation, updateViolation, deleteViolation,
      jobs, addJob, updateJob, deleteJob,
      candidates, addCandidate, updateCandidate, deleteCandidate,
      theme, toggleTheme,
      dashboardWidgets, updateDashboardWidgets,
      tasks, addTask, updateTask, deleteTask, toggleTask,
      notifications, addNotification, markNotificationRead, clearNotifications,
      registeredUsers, registerUser, updateUserRole, updateUserPermissions, hasPermission, deleteUser,
      onboardingTasks, addOnboardingTask, updateOnboardingTask, deleteOnboardingTask,
      companyRecords, addCompanyRecord, updateCompanyRecord, deleteCompanyRecord,
      timesheets, addTimesheet, updateTimesheet, deleteTimesheet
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
