import React, { useState } from 'react';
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
import { Search, Plus, Filter, MoreHorizontal, Mail, Phone, ChevronDown, X, Edit, Trash2, AlertTriangle, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAppContext, Employee } from '@/context/AppContext';
import * as XLSX from 'xlsx';

const initialEmployees = [
  { id: 'EMP-001', name: 'أحمد خالد', role: 'مهندس برمجيات أول', department: 'الهندسة', status: 'نشط', joinDate: '2021-03-15', email: 'ahmed.k@company.com', phone: '+966 50 123 4567', nationality: 'سعودي', dob: '1990-05-12', salary: '12000', bankAccount: 'SA12345678901234567890' },
  { id: 'EMP-002', name: 'سارة العتيبي', role: 'مدير التسويق', department: 'التسويق', status: 'نشط', joinDate: '2020-11-01', email: 'sara.o@company.com', phone: '+966 55 987 6543', nationality: 'سعودية', dob: '1988-11-20', salary: '15000', bankAccount: 'SA09876543210987654321' },
  { id: 'EMP-003', name: 'محمد علي', role: 'مسؤول مبيعات', department: 'المبيعات', status: 'في إجازة', joinDate: '2022-01-10', email: 'mohammed.a@company.com', phone: '+966 54 321 0987', nationality: 'مصري', dob: '1992-03-15', salary: '8000', bankAccount: 'SA11223344556677889900' },
  { id: 'EMP-004', name: 'نورة سعد', role: 'أخصائي موارد بشرية', department: 'الموارد البشرية', status: 'نشط', joinDate: '2023-05-20', email: 'noura.s@company.com', phone: '+966 56 789 0123', nationality: 'سعودية', dob: '1995-07-08', salary: '9000', bankAccount: 'SA55443322110099887766' },
  { id: 'EMP-005', name: 'عمر يوسف', role: 'محلل مالي', department: 'المالية', status: 'نشط', joinDate: '2019-08-05', email: 'omar.y@company.com', phone: '+966 59 456 7890', nationality: 'أردني', dob: '1985-12-01', salary: '14000', bankAccount: 'SA99887766554433221100' },
  { id: 'EMP-006', name: 'ليلى حسن', role: 'مصمم منتجات', department: 'الهندسة', status: 'مستقيل', joinDate: '2021-06-12', email: 'leila.h@company.com', phone: '+966 53 210 9876', nationality: 'لبنانية', dob: '1993-09-25', salary: '11000', bankAccount: 'SA12121212121212121212' },
  { id: 'EMP-007', name: 'فيصل عبدالله', role: 'مدير العمليات', department: 'العمليات', status: 'نشط', joinDate: '2018-02-28', email: 'faisal.a@company.com', phone: '+966 50 555 1234', nationality: 'سعودي', dob: '1982-04-10', salary: '20000', bankAccount: 'SA34343434343434343434' },
];

export function Employees() {
  const navigate = useNavigate();
  const { employees, addEmployee, updateEmployee, deleteEmployee, departments, theme, currentUser } = useAppContext();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedEmployees, setSelectedEmployees] = React.useState<string[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const [editingEmployee, setEditingEmployee] = React.useState<Employee | null>(null);
  const [isFilterModalOpen, setIsFilterModalOpen] = React.useState(false);
  const [filterDepartment, setFilterDepartment] = React.useState('الكل');
  const [filterStatus, setFilterStatus] = React.useState('الكل');
  const [filterStartDate, setFilterStartDate] = React.useState('');
  const [filterEndDate, setFilterEndDate] = React.useState('');
  
  const canManageEmployees = currentUser?.role === 'Admin' || currentUser?.role === 'HR' || currentUser?.role === 'Manager';
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  
  const [newEmployee, setNewEmployee] = React.useState({
    name: '', role: '', department: 'الهندسة', email: '', phone: '', joinDate: '', status: 'نشط', nationality: '', country: '', city: '', dob: '', salary: '', bankAccount: '', contractType: 'سنوي', contractEndDate: ''
  });

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    addEmployee({ ...newEmployee, salary: Number(newEmployee.salary) } as Omit<Employee, 'id'>);
    setIsAddModalOpen(false);
    setNewEmployee({ name: '', role: '', department: 'الهندسة', email: '', phone: '', joinDate: '', status: 'نشط', nationality: '', country: '', city: '', dob: '', salary: '', bankAccount: '', contractType: 'سنوي', contractEndDate: '' });
  };

  const handleEditEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEmployee) {
      updateEmployee(editingEmployee.id, { ...editingEmployee, salary: Number(editingEmployee.salary) });
      setIsEditModalOpen(false);
      setEditingEmployee(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      
      const newEmployees: Omit<Employee, 'id'>[] = data.map((row: any) => {
        // Handle Excel date numbers if needed, but for simplicity we assume strings or we just take the value
        const parseDate = (val: any) => {
          if (!val) return '';
          if (typeof val === 'number') {
            // Excel date to JS date
            const date = new Date((val - (25567 + 1)) * 86400 * 1000);
            return date.toISOString().split('T')[0];
          }
          return String(val);
        };

        return {
          name: row['الاسم'] || row['name'] || row['اسم الموظف'] || 'بدون اسم',
          role: row['المسمى الوظيفي'] || row['role'] || row['الوظيفة'] || 'غير محدد',
          department: row['القسم'] || row['department'] || row['الإدارة'] || 'غير محدد',
          status: row['الحالة'] || row['status'] || 'نشط',
          joinDate: parseDate(row['تاريخ الانضمام'] || row['joinDate']) || new Date().toISOString().split('T')[0],
          email: row['البريد الإلكتروني'] || row['email'] || row['الايميل'] || '',
          phone: row['رقم الهاتف'] || row['phone'] || row['الجوال'] || '',
          nationality: row['الجنسية'] || row['nationality'] || '',
          country: row['الدولة'] || row['country'] || '',
          city: row['المدينة'] || row['city'] || '',
          dob: parseDate(row['تاريخ الميلاد'] || row['dob']) || '',
          salary: Number(row['الراتب'] || row['salary'] || row['الراتب الأساسي'] || 0),
          bankAccount: row['الحساب البنكي'] || row['bankAccount'] || row['رقم الحساب'] || '',
          contractType: row['نوع العقد'] || row['contractType'] || 'سنوي',
          contractEndDate: parseDate(row['تاريخ انتهاء العقد'] || row['contractEndDate']) || '',
          custody: []
        };
      });

      if (newEmployees.length > 0) {
        // @ts-ignore - addEmployees exists in context but might not be typed perfectly in this file's scope if not updated
        if (typeof useAppContext().addEmployees === 'function') {
           useAppContext().addEmployees(newEmployees);
        } else {
           // Fallback if addEmployees is not available
           newEmployees.forEach(emp => addEmployee(emp));
        }
      }
      
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<string | null>(null);

  const handleDeleteEmployee = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setEmployeeToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (employeeToDelete) {
      deleteEmployee(employeeToDelete);
      setIsDeleteModalOpen(false);
      setEmployeeToDelete(null);
    }
  };

  const handleStatusChange = (id: string, newStatus: string) => {
    updateEmployee(id, { status: newStatus as any });
  };

  const toggleSelection = (id: string) => {
    setSelectedEmployees(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedEmployees.length === filteredEmployees.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(filteredEmployees.map(emp => emp.id));
    }
  };

  const handleBulkStatusChange = (newStatus: string) => {
    selectedEmployees.forEach(id => {
      updateEmployee(id, { status: newStatus as any });
    });
    setSelectedEmployees([]);
  };

  const handleBulkDepartmentChange = (newDept: string) => {
    selectedEmployees.forEach(id => {
      updateEmployee(id, { department: newDept });
    });
    setSelectedEmployees([]);
  };

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.includes(searchTerm) || emp.id.includes(searchTerm) || emp.role.includes(searchTerm);
    const matchesDept = filterDepartment === 'الكل' || emp.department === filterDepartment;
    const matchesStatus = filterStatus === 'الكل' || emp.status === filterStatus;
    
    let matchesDate = true;
    if (filterStartDate && filterEndDate) {
      matchesDate = emp.joinDate >= filterStartDate && emp.joinDate <= filterEndDate;
    } else if (filterStartDate) {
      matchesDate = emp.joinDate >= filterStartDate;
    } else if (filterEndDate) {
      matchesDate = emp.joinDate <= filterEndDate;
    }

    return matchesSearch && matchesDept && matchesStatus && matchesDate;
  });

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">دليل الموظفين</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">إدارة ملفات الموظفين، العقود، والمستندات.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="group dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl" onClick={() => setIsFilterModalOpen(true)}>
            <Filter className="h-4 w-4 ml-2 transition-transform duration-300 group-hover:scale-110 text-violet-600 dark:text-violet-400" />
            تصفية
          </Button>
          {canManageEmployees && (
            <>
              <input 
                type="file" 
                accept=".xlsx, .xls, .csv" 
                className="hidden" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
              />
              <Button onClick={() => fileInputRef.current?.click()} variant="outline" className="group dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">
                <Upload className="h-4 w-4 ml-2 transition-transform duration-300 group-hover:-translate-y-1 text-violet-600 dark:text-violet-400" />
                استيراد
              </Button>
              <Button onClick={() => setIsAddModalOpen(true)} className="bg-violet-600 hover:bg-violet-700 text-white group rounded-xl shadow-lg shadow-violet-500/20">
                <Plus className="h-4 w-4 ml-2 transition-transform duration-300 group-hover:rotate-90 group-hover:scale-125" />
                إضافة موظف
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-800/50">
          <div className="relative w-full max-w-sm group/search">
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-zinc-400 dark:text-zinc-500 transition-colors duration-300 group-focus-within/search:text-violet-600 dark:group-focus-within/search:text-violet-400" />
            <Input 
              placeholder="البحث بالاسم، الرقم الوظيفي، أو المسمى..." 
              className="pr-9 bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 transition-all duration-300 focus:ring-2 focus:ring-violet-500/20 dark:text-white dark:placeholder:text-zinc-500 rounded-xl" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="text-sm text-zinc-500 dark:text-zinc-400">
            عرض <span className="font-bold text-zinc-900 dark:text-white">{filteredEmployees.length}</span> موظفين
          </div>
        </div>
        
        <Table>
          <TableHeader>
            <TableRow className="bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 border-zinc-200 dark:border-zinc-800">
              <TableHead className="w-[50px] text-right">
                {canManageEmployees && (
                  <input 
                    type="checkbox" 
                    className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-700 text-violet-600 focus:ring-violet-500"
                    checked={filteredEmployees.length > 0 && selectedEmployees.length === filteredEmployees.length}
                    onChange={toggleSelectAll}
                  />
                )}
              </TableHead>
              <TableHead className="w-[100px] text-right dark:text-zinc-400">الرقم</TableHead>
              <TableHead className="text-right dark:text-zinc-400">الموظف</TableHead>
              <TableHead className="text-right dark:text-zinc-400">الإدارة</TableHead>
              <TableHead className="text-right dark:text-zinc-400">معلومات الاتصال</TableHead>
              <TableHead className="text-right dark:text-zinc-400">تاريخ الانضمام</TableHead>
              <TableHead className="text-right dark:text-zinc-400">الحالة</TableHead>
              <TableHead className="text-right w-[80px] dark:text-zinc-400"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEmployees.map((emp) => (
              <TableRow 
                key={emp.id} 
                className={cn(
                  "cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors border-zinc-200 dark:border-zinc-800",
                  selectedEmployees.includes(emp.id) && "bg-violet-50/50 dark:bg-violet-900/20"
                )}
                onClick={() => navigate(`/employees/${emp.id}`)}
              >
                <TableCell onClick={(e) => e.stopPropagation()}>
                  {canManageEmployees && (
                    <input 
                      type="checkbox" 
                      className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-700 text-violet-600 focus:ring-violet-500"
                      checked={selectedEmployees.includes(emp.id)}
                      onChange={() => toggleSelection(emp.id)}
                    />
                  )}
                </TableCell>
                <TableCell className="font-medium text-zinc-600 dark:text-zinc-400">{emp.id}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 flex items-center justify-center font-bold text-sm shadow-sm">
                      {emp.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="font-bold text-zinc-900 dark:text-white">{emp.name}</div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400">{emp.role}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="inline-flex items-center rounded-lg bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 text-xs font-bold text-zinc-600 dark:text-zinc-400 ring-1 ring-inset ring-zinc-500/10 dark:ring-zinc-700">
                    {emp.department}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center text-xs text-zinc-500 dark:text-zinc-400 group/mail cursor-pointer hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                      <Mail className="h-3 w-3 ml-1.5 text-zinc-400 dark:text-zinc-500 transition-transform duration-300 group-hover/mail:scale-110 group-hover/mail:text-violet-600 dark:group-hover/mail:text-violet-400 group-hover/mail:-translate-y-0.5" />
                      {emp.email}
                    </div>
                    <div className="flex items-center text-xs text-zinc-500 dark:text-zinc-400 group/phone cursor-pointer hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                      <Phone className="h-3 w-3 ml-1.5 text-zinc-400 dark:text-zinc-500 transition-transform duration-300 group-hover/phone:scale-110 group-hover/phone:text-violet-600 dark:group-hover/phone:text-violet-400 group-hover/phone:rotate-12" />
                      {emp.phone}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-zinc-500 dark:text-zinc-400 text-sm font-medium">{emp.joinDate}</TableCell>
                <TableCell>
                  {canManageEmployees ? (
                    <div className="relative inline-block group/select">
                      <select
                        className={cn(
                          "appearance-none pl-6 pr-3 py-1 text-xs font-bold rounded-full border-transparent focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-zinc-400 focus:ring-offset-2 cursor-pointer transition-all duration-300 shadow-sm",
                          emp.status === 'نشط' ? 'bg-emerald-500 text-white hover:bg-emerald-600' : 
                          emp.status === 'في إجازة' ? 'bg-amber-500 text-white hover:bg-amber-600' : 
                          'bg-rose-500 text-white hover:bg-rose-600'
                        )}
                        value={emp.status}
                        onChange={(e) => handleStatusChange(emp.id, e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <option value="نشط" className="bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white">نشط</option>
                        <option value="في إجازة" className="bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white">في إجازة</option>
                        <option value="مستقيل" className="bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white">مستقيل</option>
                      </select>
                      <ChevronDown className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-white pointer-events-none transition-transform duration-300 group-hover/select:rotate-180" />
                    </div>
                  ) : (
                    <span className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold shadow-sm",
                      emp.status === 'نشط' ? 'bg-emerald-500 text-white' : 
                      emp.status === 'في إجازة' ? 'bg-amber-500 text-white' : 
                      'bg-rose-500 text-white'
                    )}>
                      {emp.status}
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  {canManageEmployees && (
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-zinc-400 dark:text-zinc-500 hover:text-violet-600 dark:hover:text-violet-400 rounded-xl"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingEmployee(emp);
                          setIsEditModalOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-zinc-400 dark:text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl"
                        onClick={(e) => handleDeleteEmployee(emp.id, e)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Bulk Actions Bar */}
      {selectedEmployees.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl rounded-full px-6 py-3 flex items-center gap-6 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-2 border-l border-zinc-200 dark:border-zinc-800 pl-6">
            <span className="text-sm font-extrabold text-violet-600 dark:text-violet-400">{selectedEmployees.length}</span>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">موظفين مختارين</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500 dark:text-zinc-400">تغيير الحالة:</span>
              <div className="flex gap-1.5">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="h-8 text-xs dark:border-zinc-800 dark:text-zinc-300 rounded-lg"
                  onClick={() => handleBulkStatusChange('نشط')}
                >
                  نشط
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="h-8 text-xs dark:border-zinc-800 dark:text-zinc-300 rounded-lg"
                  onClick={() => handleBulkStatusChange('في إجازة')}
                >
                  إجازة
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="h-8 text-xs text-rose-600 dark:text-rose-400 dark:border-zinc-800 rounded-lg"
                  onClick={() => handleBulkStatusChange('مستقيل')}
                >
                  مستقيل
                </Button>
              </div>
            </div>

            <div className="h-6 w-px bg-zinc-200 dark:bg-zinc-800" />

            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500 dark:text-zinc-400">نقل إلى:</span>
              <select 
                className="h-8 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent dark:bg-zinc-900 px-2 dark:text-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                onChange={(e) => handleBulkDepartmentChange(e.target.value)}
                value=""
              >
                <option value="" disabled>اختر الإدارة...</option>
                {departments.map((dept, index) => (
                  <option key={`${dept.id}-${index}`} value={dept.name}>{dept.name}</option>
                ))}
              </select>
            </div>
          </div>

          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"
            onClick={() => setSelectedEmployees([])}
          >
            <X className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
          </Button>
        </div>
      )}

      {/* Add Employee Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">إضافة موظف جديد</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsAddModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form id="add-employee-form" onSubmit={handleAddEmployee} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الاسم الكامل</label>
                    <Input required value={newEmployee.name} onChange={e => setNewEmployee({...newEmployee, name: e.target.value})} placeholder="مثال: أحمد محمد" className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">المسمى الوظيفي</label>
                    <Input required value={newEmployee.role} onChange={e => setNewEmployee({...newEmployee, role: e.target.value})} placeholder="مثال: مطور واجهات" className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الإدارة</label>
                    <select required className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" value={newEmployee.department} onChange={e => setNewEmployee({...newEmployee, department: e.target.value})}>
                      {departments.map((dept, index) => (
                        <option key={`${dept.id}-${index}`} value={dept.name}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">تاريخ الانضمام</label>
                    <Input required type="date" value={newEmployee.joinDate} onChange={e => setNewEmployee({...newEmployee, joinDate: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">البريد الإلكتروني</label>
                    <Input required type="email" value={newEmployee.email} onChange={e => setNewEmployee({...newEmployee, email: e.target.value})} placeholder="email@company.com" className="text-left dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" dir="ltr" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">رقم الهاتف</label>
                    <Input required type="tel" value={newEmployee.phone} onChange={e => setNewEmployee({...newEmployee, phone: e.target.value})} placeholder="+966 5X XXX XXXX" dir="ltr" className="text-left dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الجنسية</label>
                    <Input required value={newEmployee.nationality} onChange={e => setNewEmployee({...newEmployee, nationality: e.target.value})} placeholder="مثال: ليبي" className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الدولة</label>
                    <Input required value={newEmployee.country} onChange={e => setNewEmployee({...newEmployee, country: e.target.value})} placeholder="مثال: ليبيا" className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">المدينة</label>
                    <Input required value={newEmployee.city} onChange={e => setNewEmployee({...newEmployee, city: e.target.value})} placeholder="مثال: طرابلس" className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">تاريخ الميلاد</label>
                    <Input required type="date" value={newEmployee.dob} onChange={e => setNewEmployee({...newEmployee, dob: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الراتب الأساسي (د.ل)</label>
                    <Input required type="number" value={newEmployee.salary} onChange={e => setNewEmployee({...newEmployee, salary: e.target.value})} placeholder="مثال: 3500" className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">رقم الحساب البنكي (IBAN)</label>
                    <Input required value={newEmployee.bankAccount} onChange={e => setNewEmployee({...newEmployee, bankAccount: e.target.value})} placeholder="LY..." dir="ltr" className="text-left dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">نوع العقد</label>
                    <select required className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" value={newEmployee.contractType} onChange={e => setNewEmployee({...newEmployee, contractType: e.target.value})}>
                      <option value="سنوي">سنوي</option>
                      <option value="متعاون">متعاون</option>
                      <option value="متعاون مؤقت">متعاون مؤقت</option>
                      <option value="عمالة أجنبية">عمالة أجنبية</option>
                      <option value="متدرب">متدرب</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">تاريخ انتهاء العقد</label>
                    <Input type="date" value={newEmployee.contractEndDate} onChange={e => setNewEmployee({...newEmployee, contractEndDate: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                  </div>
                </div>
              </form>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)} className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">إلغاء</Button>
              <Button type="submit" form="add-employee-form" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20">حفظ الموظف</Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Employee Modal */}
      {isEditModalOpen && editingEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">تعديل بيانات الموظف</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsEditModalOpen(false)} className="h-8 w-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              </Button>
            </div>
            <div className="p-4 overflow-y-auto">
              <form id="edit-employee-form" onSubmit={handleEditEmployee} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الاسم الكامل</label>
                    <Input required value={editingEmployee.name} onChange={e => setEditingEmployee({...editingEmployee, name: e.target.value})} className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">المسمى الوظيفي</label>
                    <Input required value={editingEmployee.role} onChange={e => setEditingEmployee({...editingEmployee, role: e.target.value})} className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الإدارة</label>
                    <select required className="flex h-9 w-full rounded-md border border-slate-200 dark:border-slate-700 bg-transparent dark:bg-slate-800 px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500 dark:text-white" value={editingEmployee.department} onChange={e => setEditingEmployee({...editingEmployee, department: e.target.value})}>
                      {departments.map((dept, index) => (
                        <option key={`${dept.id}-${index}`} value={dept.name}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">تاريخ الانضمام</label>
                    <Input required type="date" value={editingEmployee.joinDate} onChange={e => setEditingEmployee({...editingEmployee, joinDate: e.target.value})} className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">البريد الإلكتروني</label>
                    <Input required type="email" value={editingEmployee.email} onChange={e => setEditingEmployee({...editingEmployee, email: e.target.value})} dir="ltr" className="text-left dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">رقم الهاتف</label>
                    <Input required type="tel" value={editingEmployee.phone} onChange={e => setEditingEmployee({...editingEmployee, phone: e.target.value})} dir="ltr" className="text-left dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الجنسية</label>
                    <Input required value={editingEmployee.nationality || ''} onChange={e => setEditingEmployee({...editingEmployee, nationality: e.target.value})} className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الدولة</label>
                    <Input required value={editingEmployee.country || ''} onChange={e => setEditingEmployee({...editingEmployee, country: e.target.value})} className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">المدينة</label>
                    <Input required value={editingEmployee.city || ''} onChange={e => setEditingEmployee({...editingEmployee, city: e.target.value})} className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">تاريخ الميلاد</label>
                    <Input required type="date" value={editingEmployee.dob || ''} onChange={e => setEditingEmployee({...editingEmployee, dob: e.target.value})} className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الراتب الأساسي (د.ل)</label>
                    <Input required type="number" value={editingEmployee.salary} onChange={e => setEditingEmployee({...editingEmployee, salary: Number(e.target.value)})} className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">رقم الحساب البنكي (IBAN)</label>
                    <Input required value={editingEmployee.bankAccount || ''} onChange={e => setEditingEmployee({...editingEmployee, bankAccount: e.target.value})} dir="ltr" className="text-left dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">نوع العقد</label>
                    <select required className="flex h-9 w-full rounded-md border border-slate-200 dark:border-slate-700 bg-transparent dark:bg-slate-800 px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500 dark:text-white" value={editingEmployee.contractType} onChange={e => setEditingEmployee({...editingEmployee, contractType: e.target.value as any})}>
                      <option value="سنوي">سنوي</option>
                      <option value="متعاون">متعاون</option>
                      <option value="متعاون مؤقت">متعاون مؤقت</option>
                      <option value="عمالة أجنبية">عمالة أجنبية</option>
                      <option value="متدرب">متدرب</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">تاريخ انتهاء العقد</label>
                    <Input type="date" value={editingEmployee.contractEndDate} onChange={e => setEditingEmployee({...editingEmployee, contractEndDate: e.target.value})} className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                  </div>
                </div>
              </form>
            </div>
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)} className="dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">إلغاء</Button>
              <Button type="submit" form="edit-employee-form" className="bg-indigo-600 hover:bg-indigo-700 text-white">حفظ التعديلات</Button>
            </div>
          </div>
        </div>
      )}
      {/* Filter Modal */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">تصفية الموظفين</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsFilterModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الإدارة</label>
                <select 
                  className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                  value={filterDepartment} 
                  onChange={e => setFilterDepartment(e.target.value)}
                >
                  <option value="الكل">الكل</option>
                  {departments.map((dept, index) => (
                    <option key={`${dept.id}-${index}`} value={dept.name}>{dept.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الحالة</label>
                <select 
                  className="flex h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent dark:bg-zinc-800 px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-white" 
                  value={filterStatus} 
                  onChange={e => setFilterStatus(e.target.value)}
                >
                  <option value="الكل">الكل</option>
                  <option value="نشط">نشط</option>
                  <option value="في إجازة">في إجازة</option>
                  <option value="مستقيل">مستقيل</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">من تاريخ</label>
                  <Input 
                    type="date" 
                    value={filterStartDate} 
                    onChange={e => setFilterStartDate(e.target.value)}
                    className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">إلى تاريخ</label>
                  <Input 
                    type="date" 
                    value={filterEndDate} 
                    onChange={e => setFilterEndDate(e.target.value)}
                    className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl"
                  />
                </div>
              </div>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => {
                setFilterDepartment('الكل');
                setFilterStatus('الكل');
                setFilterStartDate('');
                setFilterEndDate('');
                setIsFilterModalOpen(false);
              }} className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">إعادة ضبط</Button>
              <Button type="button" onClick={() => setIsFilterModalOpen(false)} className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20">تطبيق</Button>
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
                هل أنت متأكد من رغبتك في حذف هذا الموظف؟ لا يمكن التراجع عن هذا الإجراء وسيتم حذف كافة البيانات المرتبطة به.
              </p>
            </div>
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex flex-row-reverse gap-2">
              <Button 
                variant="destructive" 
                onClick={confirmDelete}
                className="flex-1"
              >
                حذف الموظف
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setEmployeeToDelete(null);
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
