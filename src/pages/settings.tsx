import React, { useState } from 'react';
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
import { 
  Search, Plus, Building, Edit, Trash2, X, Users, Key, AlertTriangle,
  LayoutDashboard, Briefcase, Building2, UserPlus, FileSignature, 
  HeartPulse, FileBox, UserCheck, Clock, CalendarClock, CalendarDays, 
  TrendingUp, GraduationCap, FileText, Settings as SettingsIcon
} from 'lucide-react';
import { useAppContext, User, UserRole, AVAILABLE_MODULES, getDefaultPermissions } from '@/context/AppContext';

const moduleIcons: Record<string, React.ElementType> = {
  dashboard: LayoutDashboard,
  organization: Briefcase,
  companies: Building2,
  employees: Users,
  recruitment: UserPlus,
  contracts: FileSignature,
  disciplinary: AlertTriangle,
  wellness: HeartPulse,
  records: FileBox,
  onboarding: UserCheck,
  attendance: Clock,
  timesheets: CalendarClock,
  leave: CalendarDays,
  performance: TrendingUp,
  training: GraduationCap,
  templates: FileText,
  settings: SettingsIcon,
};

export function Settings() {
  const { departments, addDepartment, updateDepartment, deleteDepartment, employees, registeredUsers, registerUser, updateUserRole, updateUserPermissions, deleteUser, companies } = useAppContext();
  const [activeTab, setActiveTab] = useState<'departments' | 'users'>('departments');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<any>(null);
  const [newDept, setNewDept] = useState({ name: '', managerId: '', companyId: '' });

  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingPermissions, setEditingPermissions] = useState<string[]>([]);
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Employee' as UserRole });
  const [newUserPermissions, setNewUserPermissions] = useState<string[]>(getDefaultPermissions('Employee'));

  const handleAddDept = (e: React.FormEvent) => {
    e.preventDefault();
    addDepartment(newDept);
    setIsAddModalOpen(false);
    setNewDept({ name: '', managerId: '', companyId: '' });
  };

  const handleEditDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDept) {
      updateDepartment(editingDept.id, editingDept);
      setIsEditModalOpen(false);
      setEditingDept(null);
    }
  };

  const [isDeleteDeptModalOpen, setIsDeleteDeptModalOpen] = useState(false);
  const [deptToDelete, setDeptToDelete] = useState<string | null>(null);

  const [isDeleteUserModalOpen, setIsDeleteUserModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  const handleDeleteDept = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDeptToDelete(id);
    setIsDeleteDeptModalOpen(true);
  };

  const confirmDeleteDept = () => {
    if (deptToDelete) {
      deleteDepartment(deptToDelete);
      setIsDeleteDeptModalOpen(false);
      setDeptToDelete(null);
    }
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    registerUser({ ...newUser, permissions: newUserPermissions });
    setIsAddUserModalOpen(false);
    setNewUser({ name: '', email: '', role: 'Employee' });
    setNewUserPermissions(getDefaultPermissions('Employee'));
    alert('تم إنشاء الحساب بنجاح.');
  };

  const handleEditUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      updateUserRole(editingUser.id, editingUser.role);
      updateUserPermissions(editingUser.id, editingPermissions);
      setIsEditUserModalOpen(false);
      setEditingUser(null);
    }
  };

  const handleDeleteUser = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setUserToDelete(id);
    setIsDeleteUserModalOpen(true);
  };

  const confirmDeleteUser = () => {
    if (userToDelete) {
      deleteUser(userToDelete);
      setIsDeleteUserModalOpen(false);
      setUserToDelete(null);
    }
  };

  const filteredDepts = departments.filter(dept => dept.name.includes(searchTerm));
  const filteredUsers = registeredUsers.filter(user => user.name.includes(searchTerm) || user.email.includes(searchTerm));

  return (
    <div className="space-y-6 animate-in fade-in duration-300" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">الإعدادات</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">إدارة الأقسام، حسابات المستخدمين، والصلاحيات.</p>
      </div>

      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'departments' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'}`}
          onClick={() => setActiveTab('departments')}
        >
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4" /> الأقسام
          </div>
        </button>
        <button
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'users' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'}`}
          onClick={() => setActiveTab('users')}
        >
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4" /> حسابات المستخدمين
          </div>
        </button>
      </div>

      {activeTab === 'departments' && (
        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm animate-in fade-in">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
              <Building className="h-5 w-5 text-indigo-600 dark:text-indigo-400" /> إدارة الأقسام
            </CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative w-64 group/search">
                <Search className="absolute right-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500 transition-colors duration-300 group-focus-within/search:text-indigo-600 dark:group-focus-within/search:text-indigo-400" />
                <Input 
                  placeholder="البحث عن قسم..." 
                  className="pr-9 bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 transition-all duration-300 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 dark:text-white" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button onClick={() => setIsAddModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white group">
                <Plus className="h-4 w-4 ml-2 transition-transform duration-300 group-hover:rotate-90 group-hover:scale-125" />
                إضافة قسم
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 border-slate-200 dark:border-slate-800">
                <TableHead className="text-right dark:text-slate-400">القسم</TableHead>
                <TableHead className="text-right dark:text-slate-400">الشركة التابعة</TableHead>
                <TableHead className="text-right dark:text-slate-400">المدير المسؤول</TableHead>
                <TableHead className="text-right dark:text-slate-400">عدد الموظفين</TableHead>
                <TableHead className="text-right w-[100px] dark:text-slate-400">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDepts.map((dept, index) => {
                const manager = employees.find(e => e.id === dept.managerId);
                const company = companies.find(c => c.id === dept.companyId);
                const empCount = employees.filter(e => e.department === dept.name && (!dept.companyId || e.companyId === dept.companyId)).length;
                return (
                  <TableRow key={`${dept.id}-${index}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-slate-200 dark:border-slate-800">
                    <TableCell className="font-medium text-slate-900 dark:text-white">{dept.name}</TableCell>
                    <TableCell className="text-slate-600 dark:text-slate-400">
                      <span className="inline-flex items-center rounded-lg bg-indigo-50 dark:bg-indigo-900/20 px-2.5 py-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 ring-1 ring-inset ring-indigo-500/10 dark:ring-indigo-700">
                        {company ? company.name : 'المركز الرئيسي'}
                      </span>
                    </TableCell>
                    <TableCell className="text-slate-600 dark:text-slate-400">{manager ? manager.name : 'غير محدد'}</TableCell>
                    <TableCell className="text-slate-600 dark:text-slate-400">{empCount} موظف</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
                          onClick={() => {
                            setEditingDept(dept);
                            setIsEditModalOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400"
                          onClick={(e) => handleDeleteDept(dept.id, e)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filteredDepts.length === 0 && (
                <TableRow className="border-slate-200 dark:border-slate-800">
                  <TableCell colSpan={4} className="text-center text-slate-500 dark:text-slate-400 py-8">لا توجد أقسام مطابقة للبحث</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      )}

      {activeTab === 'users' && (
        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm animate-in fade-in">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                <Key className="h-5 w-5 text-indigo-600 dark:text-indigo-400" /> إدارة الحسابات والصلاحيات
              </CardTitle>
              <div className="flex items-center gap-2">
                <div className="relative w-64 group/search">
                  <Search className="absolute right-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500 transition-colors duration-300 group-focus-within/search:text-indigo-600 dark:group-focus-within/search:text-indigo-400" />
                  <Input 
                    placeholder="البحث عن مستخدم..." 
                    className="pr-9 bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 transition-all duration-300 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 dark:text-white" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button onClick={() => setIsAddUserModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white group">
                  <Plus className="h-4 w-4 ml-2 transition-transform duration-300 group-hover:rotate-90 group-hover:scale-125" />
                  إنشاء حساب
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 border-slate-200 dark:border-slate-800">
                  <TableHead className="text-right dark:text-slate-400">الاسم</TableHead>
                  <TableHead className="text-right dark:text-slate-400">البريد الإلكتروني</TableHead>
                  <TableHead className="text-right dark:text-slate-400">الصلاحية</TableHead>
                  <TableHead className="text-right w-[100px] dark:text-slate-400">إجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-slate-200 dark:border-slate-800">
                    <TableCell className="font-medium text-slate-900 dark:text-white">{user.name}</TableCell>
                    <TableCell className="text-slate-600 dark:text-slate-400" dir="ltr">{user.email}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                        user.role === 'Admin' ? 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 ring-purple-700/10' :
                        user.role === 'HR' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 ring-blue-700/10' :
                        user.role === 'Manager' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 ring-emerald-700/10' :
                        user.role === 'Pending' ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 ring-amber-700/10' :
                        'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-400 ring-slate-700/10'
                      }`}>
                        {user.role}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
                          onClick={() => {
                            setEditingUser(user);
                            setEditingPermissions(user.permissions || getDefaultPermissions(user.role));
                            setIsEditUserModalOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400"
                          onClick={(e) => handleDeleteUser(user.id, e)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredUsers.length === 0 && (
                  <TableRow className="border-slate-200 dark:border-slate-800">
                    <TableCell colSpan={4} className="text-center text-slate-500 dark:text-slate-400 py-8">لا يوجد مستخدمين</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Add Dept Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">إضافة قسم جديد</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsAddModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6">
              <form id="add-dept-form" onSubmit={handleAddDept} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">اسم القسم</label>
                  <Input required value={newDept.name} onChange={e => setNewDept({...newDept, name: e.target.value})} placeholder="مثال: تقنية المعلومات" className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الشركة التابعة</label>
                  <select 
                    className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                    value={newDept.companyId || ''} 
                    onChange={e => setNewDept({...newDept, companyId: e.target.value})}
                  >
                    <option value="" className="dark:bg-zinc-800">بدون شركة تابعة (المركز الرئيسي)</option>
                    {companies.map(company => (
                      <option key={company.id} value={company.id} className="dark:bg-zinc-800">{company.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">المدير المسؤول</label>
                  <select 
                    className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                    value={newDept.managerId} 
                    onChange={e => setNewDept({...newDept, managerId: e.target.value})}
                  >
                    <option value="" className="dark:bg-zinc-800">بدون مدير</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id} className="dark:bg-zinc-800">{emp.name}</option>
                    ))}
                  </select>
                </div>
              </form>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)} className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">إلغاء</Button>
              <Button type="submit" form="add-dept-form" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20">حفظ القسم</Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Dept Modal */}
      {isEditModalOpen && editingDept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">تعديل القسم</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsEditModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6">
              <form id="edit-dept-form" onSubmit={handleEditDept} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">اسم القسم</label>
                  <Input required value={editingDept.name} onChange={e => setEditingDept({...editingDept, name: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الشركة التابعة</label>
                  <select 
                    className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                    value={editingDept.companyId || ''} 
                    onChange={e => setEditingDept({...editingDept, companyId: e.target.value})}
                  >
                    <option value="" className="dark:bg-zinc-800">بدون شركة تابعة (المركز الرئيسي)</option>
                    {companies.map(company => (
                      <option key={company.id} value={company.id} className="dark:bg-zinc-800">{company.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">المدير المسؤول</label>
                  <select 
                    className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                    value={editingDept.managerId || ''} 
                    onChange={e => setEditingDept({...editingDept, managerId: e.target.value})}
                  >
                    <option value="" className="dark:bg-zinc-800">بدون مدير</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id} className="dark:bg-zinc-800">{emp.name}</option>
                    ))}
                  </select>
                </div>
              </form>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)} className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">إلغاء</Button>
              <Button type="submit" form="edit-dept-form" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20">حفظ التعديلات</Button>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">إنشاء حساب جديد</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsAddUserModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6">
              <form id="add-user-form" onSubmit={handleAddUser} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الاسم</label>
                  <Input required value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">البريد الإلكتروني</label>
                  <Input required type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} dir="ltr" className="text-left dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الصلاحية الأساسية</label>
                  <select 
                    className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                    value={newUser.role} 
                    onChange={e => {
                      const newRole = e.target.value as UserRole;
                      setNewUser({...newUser, role: newRole});
                      setNewUserPermissions(getDefaultPermissions(newRole));
                    }}
                  >
                    <option value="Pending" className="dark:bg-zinc-800">قيد الانتظار (Pending)</option>
                    <option value="Employee" className="dark:bg-zinc-800">موظف (Employee)</option>
                    <option value="Manager" className="dark:bg-zinc-800">مدير (Manager)</option>
                    <option value="HR" className="dark:bg-zinc-800">موارد بشرية (HR)</option>
                    <option value="Admin" className="dark:bg-zinc-800">مدير نظام (Admin)</option>
                  </select>
                </div>
                
                <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">صلاحيات الوصول المخصصة</label>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      className="text-xs h-7 text-violet-600 dark:text-violet-400"
                      onClick={() => setNewUserPermissions(getDefaultPermissions(newUser.role))}
                    >
                      إعادة للوضع الافتراضي
                    </Button>
                  </div>
                  <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
                    <table className="w-full text-sm text-right">
                      <thead className="sticky top-0 bg-white dark:bg-zinc-900 z-10">
                        <tr className="border-b border-zinc-200 dark:border-zinc-800">
                          <th className="pb-2 font-medium text-zinc-500">القسم</th>
                          <th className="pb-2 font-medium text-zinc-500 text-center">عرض</th>
                          <th className="pb-2 font-medium text-zinc-500 text-center">إضافة</th>
                          <th className="pb-2 font-medium text-zinc-500 text-center">تعديل</th>
                          <th className="pb-2 font-medium text-zinc-500 text-center">حذف</th>
                        </tr>
                      </thead>
                      <tbody>
                        {AVAILABLE_MODULES.map(module => {
                          const Icon = moduleIcons[module.id] || SettingsIcon;
                          return (
                          <tr key={module.id} className="border-b border-zinc-100 dark:border-zinc-800/50 last:border-0">
                            <td className="py-2 text-zinc-700 dark:text-zinc-300">
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                                <span>{module.label}</span>
                              </div>
                            </td>
                            {['view', 'add', 'edit', 'delete'].map(action => {
                              const permString = `${module.id}.${action}`;
                              const isAvailable = module.actions.includes(action);
                              return (
                                <td key={action} className="py-2 text-center">
                                  {isAvailable ? (
                                    <input 
                                      type="checkbox" 
                                      className="rounded border-zinc-300 text-violet-600 focus:ring-violet-600 dark:border-zinc-700 dark:bg-zinc-800 dark:checked:bg-violet-600"
                                      checked={newUserPermissions.includes(permString) || (action === 'view' && newUserPermissions.includes(module.id))}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setNewUserPermissions([...newUserPermissions.filter(p => p !== module.id), permString]);
                                        } else {
                                          setNewUserPermissions(newUserPermissions.filter(id => id !== permString && id !== module.id));
                                        }
                                      }}
                                    />
                                  ) : (
                                    <span className="text-zinc-300 dark:text-zinc-700">-</span>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </form>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsAddUserModalOpen(false)} className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">إلغاء</Button>
              <Button type="submit" form="add-user-form" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20">إنشاء الحساب</Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {isEditUserModalOpen && editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">تعديل الحساب</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsEditUserModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6">
              <form id="edit-user-form" onSubmit={handleEditUser} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الاسم</label>
                  <Input required value={editingUser.name} onChange={e => setEditingUser({...editingUser, name: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">البريد الإلكتروني</label>
                  <Input required type="email" value={editingUser.email} onChange={e => setEditingUser({...editingUser, email: e.target.value})} dir="ltr" className="text-left dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الصلاحية الأساسية</label>
                  <select 
                    className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                    value={editingUser.role} 
                    onChange={e => {
                      const newRole = e.target.value as UserRole;
                      setEditingUser({...editingUser, role: newRole});
                      setEditingPermissions(getDefaultPermissions(newRole));
                    }}
                  >
                    <option value="Pending" className="dark:bg-zinc-800">قيد الانتظار (Pending)</option>
                    <option value="Employee" className="dark:bg-zinc-800">موظف (Employee)</option>
                    <option value="Manager" className="dark:bg-zinc-800">مدير (Manager)</option>
                    <option value="HR" className="dark:bg-zinc-800">موارد بشرية (HR)</option>
                    <option value="Admin" className="dark:bg-zinc-800">مدير نظام (Admin)</option>
                  </select>
                </div>
                
                <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">صلاحيات الوصول المخصصة</label>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      className="text-xs h-7 text-violet-600 dark:text-violet-400"
                      onClick={() => setEditingPermissions(getDefaultPermissions(editingUser.role))}
                    >
                      إعادة للوضع الافتراضي
                    </Button>
                  </div>
                  <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
                    <table className="w-full text-sm text-right">
                      <thead className="sticky top-0 bg-white dark:bg-zinc-900 z-10">
                        <tr className="border-b border-zinc-200 dark:border-zinc-800">
                          <th className="pb-2 font-medium text-zinc-500">القسم</th>
                          <th className="pb-2 font-medium text-zinc-500 text-center">عرض</th>
                          <th className="pb-2 font-medium text-zinc-500 text-center">إضافة</th>
                          <th className="pb-2 font-medium text-zinc-500 text-center">تعديل</th>
                          <th className="pb-2 font-medium text-zinc-500 text-center">حذف</th>
                        </tr>
                      </thead>
                      <tbody>
                        {AVAILABLE_MODULES.map(module => {
                          const Icon = moduleIcons[module.id] || SettingsIcon;
                          return (
                          <tr key={module.id} className="border-b border-zinc-100 dark:border-zinc-800/50 last:border-0">
                            <td className="py-2 text-zinc-700 dark:text-zinc-300">
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                                <span>{module.label}</span>
                              </div>
                            </td>
                            {['view', 'add', 'edit', 'delete'].map(action => {
                              const permString = `${module.id}.${action}`;
                              const isAvailable = module.actions.includes(action);
                              return (
                                <td key={action} className="py-2 text-center">
                                  {isAvailable ? (
                                    <input 
                                      type="checkbox" 
                                      className="rounded border-zinc-300 text-violet-600 focus:ring-violet-600 dark:border-zinc-700 dark:bg-zinc-800 dark:checked:bg-violet-600"
                                      checked={editingPermissions.includes(permString) || (action === 'view' && editingPermissions.includes(module.id))}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setEditingPermissions([...editingPermissions.filter(p => p !== module.id), permString]);
                                        } else {
                                          setEditingPermissions(editingPermissions.filter(id => id !== permString && id !== module.id));
                                        }
                                      }}
                                    />
                                  ) : (
                                    <span className="text-zinc-300 dark:text-zinc-700">-</span>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </form>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsEditUserModalOpen(false)} className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">إلغاء</Button>
              <Button type="submit" form="edit-user-form" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20">حفظ التعديلات</Button>
            </div>
          </div>
        </div>
      )}
      {/* Delete Dept Confirmation Modal */}
      {isDeleteDeptModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-900/30 mb-5">
                <AlertTriangle className="h-7 w-7 text-rose-600 dark:text-rose-400" />
              </div>
              <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white mb-2">تأكيد حذف القسم</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
                هل أنت متأكد من رغبتك في حذف هذا القسم؟ سيتم إزالة القسم من ملفات الموظفين المرتبطين به.
              </p>
            </div>
            <div className="p-5 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex flex-row-reverse gap-3">
              <Button 
                variant="destructive" 
                onClick={confirmDeleteDept}
                className="flex-1 rounded-xl shadow-lg shadow-rose-500/20"
              >
                حذف القسم
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsDeleteDeptModalOpen(false);
                  setDeptToDelete(null);
                }}
                className="flex-1 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl"
              >
                إلغاء
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {isDeleteUserModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-900/30 mb-5">
                <AlertTriangle className="h-7 w-7 text-rose-600 dark:text-rose-400" />
              </div>
              <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white mb-2">تأكيد حذف الحساب</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
                هل أنت متأكد من رغبتك في حذف هذا الحساب؟ لن يتمكن المستخدم من الدخول إلى النظام بعد الآن.
              </p>
            </div>
            <div className="p-5 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex flex-row-reverse gap-3">
              <Button 
                variant="destructive" 
                onClick={confirmDeleteUser}
                className="flex-1 rounded-xl shadow-lg shadow-rose-500/20"
              >
                حذف الحساب
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsDeleteUserModalOpen(false);
                  setUserToDelete(null);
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
