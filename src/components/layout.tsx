import React from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Building,
  CalendarDays, 
  Clock, 
  GraduationCap, 
  TrendingUp, 
  Settings,
  Menu,
  Bell,
  Search,
  LogOut,
  Sun,
  Moon,
  Check,
  Info,
  AlertTriangle as AlertIcon,
  X as CloseIcon,
  UserPlus,
  FileText,
  BrainCircuit,
  FileSignature,
  Gavel,
  HeartPulse
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAppContext, Notification } from '@/context/AppContext';
import { PdfExport } from '@/components/PdfExport';

const navItems = [
  { name: 'لوحة القيادة', href: '/', icon: LayoutDashboard, permission: 'dashboard' },
  { name: 'الهيكل التنظيمي', href: '/organization', icon: Briefcase, permission: 'organization' },
  { name: 'الشركات التابعة', href: '/companies', icon: Building, permission: 'companies' },
  { name: 'شؤون الموظفين', href: '/employees', icon: Users, permission: 'employees' },
  { name: 'التوظيف الذكي', href: '/recruitment', icon: BrainCircuit, permission: 'recruitment' },
  { name: 'إدارة العقود', href: '/contracts', icon: FileSignature, permission: 'contracts' },
  { name: 'المخالفات والجزاءات', href: '/disciplinary', icon: Gavel, permission: 'disciplinary' },
  { name: 'الصحة المهنية', href: '/wellness', icon: HeartPulse, permission: 'wellness' },
  { name: 'الصادر والوارد', href: '/records', icon: FileText, permission: 'records' },
  { name: 'تهيئة الموظفين', href: '/onboarding', icon: UserPlus, permission: 'onboarding' },
  { name: 'الحضور والانصراف', href: '/attendance', icon: Clock, permission: 'attendance' },
  { name: 'سجل ساعات العمل', href: '/timesheet', icon: Clock, permission: 'timesheets' },
  { name: 'الإجازات', href: '/leave', icon: CalendarDays, permission: 'leave' },
  { name: 'إدارة الأداء', href: '/performance', icon: TrendingUp, permission: 'performance' },
  { name: 'التدريب والتطوير', href: '/training', icon: GraduationCap, permission: 'training' },
  { name: 'نماذج العمل', href: '/templates', icon: FileText, permission: 'templates' },
  { name: 'الإعدادات', href: '/settings', icon: Settings, permission: 'settings' },
];

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [notificationsOpen, setNotificationsOpen] = React.useState(false);
  const { currentUser, logout, theme, toggleTheme, notifications, markNotificationRead, clearNotifications, hasPermission } = useAppContext();

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'success': return <Check className="h-4 w-4 text-emerald-500" />;
      case 'warning': return <AlertIcon className="h-4 w-4 text-amber-500" />;
      case 'error': return <CloseIcon className="h-4 w-4 text-red-500" />;
      default: return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  const filteredNavItems = navItems.filter(item => hasPermission(item.permission));

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex transition-colors duration-300" dir="rtl">
      {/* Sidebar */}
      <aside 
        aria-label="القائمة الجانبية"
        className={cn(
          "bg-zinc-950 text-zinc-400 w-64 flex-shrink-0 transition-all duration-300 flex flex-col z-50 border-l border-zinc-800 print:hidden",
          !sidebarOpen && "-mr-64 hidden lg:flex lg:w-20 lg:mr-0"
        )}
      >
        <div className="h-16 flex items-center justify-center border-b border-zinc-800 px-4">
          {sidebarOpen ? (
            <span className="text-xl font-bold text-white tracking-tight">HR Analytics <span className="text-violet-500">Pro</span></span>
          ) : (
            <span className="text-xl font-bold text-white tracking-tight">HR</span>
          )}
        </div>
        
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1.5" aria-label="التنقل الرئيسي">
          {filteredNavItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) => cn(
                "group flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 active:scale-95",
                isActive 
                  ? "bg-violet-600 text-white shadow-lg shadow-violet-900/20" 
                  : "hover:bg-zinc-900 hover:text-zinc-100"
              )}
            >
              {({ isActive }) => (
                <>
                  <item.icon className={cn(
                    "h-5 w-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-125", 
                    sidebarOpen ? "ml-3" : "mx-auto",
                    isActive ? "scale-110" : ""
                  )} />
                  {sidebarOpen && <span>{item.name}</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        
        <div className="p-4 border-t border-zinc-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="h-9 w-9 rounded-xl bg-violet-600 flex items-center justify-center text-white font-bold text-sm shadow-inner">
                {currentUser?.name.charAt(0) || 'م'}
              </div>
              {sidebarOpen && (
                <div className="mr-3">
                  <p className="text-sm font-semibold text-white truncate max-w-[120px]">{currentUser?.name || 'مستخدم'}</p>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider truncate max-w-[120px]">{currentUser?.role || 'موظف'}</p>
                </div>
              )}
            </div>
            {sidebarOpen && (
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={logout} 
                className="text-zinc-500 hover:text-white hover:bg-zinc-900 rounded-lg" 
                aria-label="تسجيل الخروج"
                title="تسجيل الخروج"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-4 sm:px-6 lg:px-8 transition-colors duration-300 sticky top-0 z-40 print:hidden" role="banner">
          <div className="flex items-center">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setSidebarOpen(!sidebarOpen)} 
              className="ml-2 group text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
              aria-label={sidebarOpen ? "إغلاق القائمة الجانبية" : "فتح القائمة الجانبية"}
            >
              <Menu className="h-5 w-5 transition-transform duration-300 group-hover:rotate-180" aria-hidden="true" />
            </Button>
            <div className="relative w-64 hidden sm:block group/search">
              <Search className="absolute right-2.5 top-2.5 h-4 w-4 text-zinc-400 transition-colors duration-300 group-focus-within/search:text-violet-600" aria-hidden="true" />
              <Input 
                type="search" 
                placeholder="البحث عن موظفين، تقارير..." 
                className="pr-9 bg-zinc-100 dark:bg-zinc-800 border-none transition-all duration-300 focus:bg-white dark:focus:bg-zinc-700 focus:ring-2 focus:ring-violet-500/20 dark:text-white dark:placeholder:text-zinc-500 rounded-xl" 
                aria-label="البحث في النظام"
              />
            </div>
          </div>
          <div className="flex items-center space-x-4 space-x-reverse">
            <PdfExport />
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleTheme} 
              className="text-zinc-500 hover:text-violet-600 dark:text-zinc-400 dark:hover:text-violet-400 transition-all duration-300 hover:rotate-12 active:scale-90 rounded-lg"
              aria-label={theme === 'light' ? "تفعيل الوضع الليلي" : "تفعيل الوضع النهاري"}
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </Button>
            
            <div className="relative">
              <Button 
                variant="ghost" 
                size="icon" 
                className="relative group text-zinc-500 dark:text-zinc-400 transition-all duration-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg" 
                aria-label="التنبيهات"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
              >
                <Bell className="h-5 w-5 transition-transform duration-300 group-hover:animate-bounce group-hover:text-violet-600 dark:group-hover:text-violet-400" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-4 w-4 flex items-center justify-center rounded-full bg-rose-500 text-[10px] text-white border-2 border-white dark:border-zinc-900 transition-transform duration-300 group-hover:scale-110" aria-hidden="true">
                    {unreadCount}
                  </span>
                )}
              </Button>

              {notificationsOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotificationsOpen(false)} />
                  <div className="absolute left-0 mt-2 w-80 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-200 overflow-hidden">
                    <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-800/50">
                      <h3 className="font-semibold text-sm text-zinc-900 dark:text-white">التنبيهات</h3>
                      <button 
                        onClick={clearNotifications}
                        className="text-xs text-violet-600 dark:text-violet-400 hover:underline"
                      >
                        مسح الكل
                      </button>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell className="h-8 w-8 text-zinc-300 dark:text-zinc-700 mx-auto mb-2" />
                          <p className="text-sm text-zinc-500 dark:text-zinc-400">لا توجد تنبيهات جديدة</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                          {notifications.map((notif) => (
                            <div 
                              key={notif.id} 
                              className={cn(
                                "p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer flex gap-3",
                                !notif.read && "bg-violet-50/30 dark:bg-violet-900/10"
                              )}
                              onClick={() => markNotificationRead(notif.id)}
                            >
                              <div className="mt-1 shrink-0">
                                {getNotificationIcon(notif.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-zinc-900 dark:text-white truncate">{notif.title}</p>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-0.5">{notif.message}</p>
                                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-1">
                                  {new Date(notif.date).toLocaleTimeString('ar-LY', { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                              {!notif.read && (
                                <div className="h-2 w-2 rounded-full bg-violet-600 mt-2 shrink-0" />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 text-center bg-zinc-50/50 dark:bg-zinc-800/50">
                      <Link to="/notifications" onClick={() => setNotificationsOpen(false)}>
                        <Button variant="ghost" size="sm" className="text-xs w-full text-zinc-500 dark:text-zinc-400 hover:text-violet-600 dark:hover:text-violet-400">
                          عرض كافة التنبيهات
                        </Button>
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
