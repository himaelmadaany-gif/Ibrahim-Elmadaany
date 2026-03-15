import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, CheckCircle2, Circle, Clock, UserPlus, Calendar, Trash2, Edit, ListChecks } from 'lucide-react';

export function Onboarding() {
  const { employees, onboardingTasks, addOnboardingTask, updateOnboardingTask, deleteOnboardingTask } = useAppContext();
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [editId, setEditId] = useState<string | null>(null);

  // Get employees who joined recently (e.g., in the last 6 months) or have onboarding tasks
  const recentEmployees = employees.filter(emp => {
    const joinDate = new Date(emp.joinDate);
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    return joinDate >= sixMonthsAgo || onboardingTasks.some(t => t.employeeId === emp.id);
  });

  const getEmployeeTasks = (empId: string) => onboardingTasks.filter(t => t.employeeId === empId);

  const getProgress = (empId: string) => {
    const tasks = getEmployeeTasks(empId);
    if (tasks.length === 0) return 0;
    const completed = tasks.filter(t => t.status === 'مكتمل').length;
    return Math.round((completed / tasks.length) * 100);
  };

  const handleOpenModal = (empId: string, task?: any) => {
    setSelectedEmployee(empId);
    if (task) {
      setEditId(task.id);
      setTitle(task.title);
      setDescription(task.description);
      setAssignedTo(task.assignedTo);
      setDueDate(task.dueDate);
    } else {
      setEditId(null);
      setTitle('');
      setDescription('');
      setAssignedTo('');
      setDueDate(new Date().toISOString().split('T')[0]);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;

    if (editId) {
      updateOnboardingTask(editId, { title, description, assignedTo, dueDate });
    } else {
      addOnboardingTask({
        employeeId: selectedEmployee,
        title,
        description,
        assignedTo,
        dueDate,
        status: 'قيد الانتظار'
      });
    }
    setIsModalOpen(false);
  };

  const toggleTaskStatus = (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'مكتمل' ? 'قيد الانتظار' : 'مكتمل';
    updateOnboardingTask(taskId, { status: newStatus });
  };

  const generateStandardChecklist = (empId: string) => {
    const standardTasks = [
      { title: 'إعداد البريد الإلكتروني', description: 'إنشاء حساب بريد إلكتروني رسمي للموظف', assignedTo: 'تقنية المعلومات', dueDate: new Date().toISOString().split('T')[0] },
      { title: 'تسليم جهاز الحاسب', description: 'تجهيز وتسليم جهاز الحاسب المحمول وملحقاته', assignedTo: 'تقنية المعلومات', dueDate: new Date().toISOString().split('T')[0] },
      { title: 'توقيع العقد', description: 'توقيع عقد العمل واستلام نسخة منه', assignedTo: 'الموارد البشرية', dueDate: new Date().toISOString().split('T')[0] },
      { title: 'جولة تعريفية', description: 'جولة للتعريف بمرافق الشركة والأقسام المختلفة', assignedTo: 'الموارد البشرية', dueDate: new Date().toISOString().split('T')[0] },
      { title: 'تسليم بطاقة العمل', description: 'إصدار وتسليم بطاقة الدخول لمبنى الشركة', assignedTo: 'الموارد البشرية', dueDate: new Date().toISOString().split('T')[0] },
    ];

    standardTasks.forEach(task => {
      addOnboardingTask({
        employeeId: empId,
        ...task,
        status: 'قيد الانتظار'
      });
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white flex items-center gap-3">
            <UserPlus className="h-8 w-8 text-violet-600 dark:text-violet-400" />
            تهيئة الموظفين الجدد
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-2">
            إدارة وتتبع مهام التهيئة والإعداد للموظفين المنضمين حديثاً
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {recentEmployees.map(emp => {
          const tasks = getEmployeeTasks(emp.id);
          const progress = getProgress(emp.id);
          
          return (
            <Card key={emp.id} className="border-zinc-200 dark:border-zinc-800 overflow-hidden">
              <div className="bg-zinc-50 dark:bg-zinc-800/50 p-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center text-violet-600 dark:text-violet-400 font-bold text-lg">
                    {emp.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-zinc-900 dark:text-white">{emp.name}</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">{emp.role} - {emp.department}</p>
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-2xl font-bold text-violet-600 dark:text-violet-400">{progress}%</div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">نسبة الإنجاز</div>
                </div>
              </div>
              
              <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-800">
                <div 
                  className="h-full bg-violet-600 transition-all duration-500" 
                  style={{ width: `${progress}%` }}
                />
              </div>

              <CardContent className="p-4">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-semibold text-zinc-900 dark:text-white">قائمة المهام ({tasks.length})</h4>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => generateStandardChecklist(emp.id)}
                      className="text-zinc-600 border-zinc-200 hover:bg-zinc-50 dark:text-zinc-400 dark:border-zinc-800 dark:hover:bg-zinc-800/50"
                      title="إضافة قائمة مهام قياسية"
                    >
                      <ListChecks className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleOpenModal(emp.id)}
                      className="text-violet-600 border-violet-200 hover:bg-violet-50 dark:border-violet-900/50 dark:hover:bg-violet-900/20"
                    >
                      <Plus className="h-4 w-4 ml-1" />
                      إضافة مهمة
                    </Button>
                  </div>
                </div>

                {tasks.length === 0 ? (
                  <div className="text-center py-8 text-zinc-500 dark:text-zinc-400">
                    <CheckCircle2 className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p>لا توجد مهام تهيئة لهذا الموظف</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {tasks.map(task => (
                      <div 
                        key={task.id} 
                        className={`flex items-start gap-3 p-3 rounded-xl border transition-colors ${
                          task.status === 'مكتمل' 
                            ? 'bg-emerald-50/50 border-emerald-100 dark:bg-emerald-900/10 dark:border-emerald-900/30' 
                            : 'bg-white border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800'
                        }`}
                      >
                        <button 
                          onClick={() => toggleTaskStatus(task.id, task.status)}
                          className="mt-0.5 flex-shrink-0 text-zinc-400 hover:text-emerald-600 transition-colors"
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
                              <UserPlus className="h-3 w-3" />
                              {task.assignedTo}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {task.dueDate}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <button 
                            onClick={() => handleOpenModal(emp.id, task)}
                            className="p-1.5 text-zinc-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/30 rounded-md transition-colors"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          <button 
                            onClick={() => deleteOnboardingTask(task.id)}
                            className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-md transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Add/Edit Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-zinc-200 dark:border-zinc-800">
            <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
                {editId ? 'تعديل مهمة' : 'إضافة مهمة جديدة'}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">عنوان المهمة</label>
                <Input 
                  required 
                  value={title} 
                  onChange={e => setTitle(e.target.value)} 
                  placeholder="مثال: إعداد البريد الإلكتروني"
                  className="bg-zinc-50 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">الوصف</label>
                <Input 
                  value={description} 
                  onChange={e => setDescription(e.target.value)} 
                  placeholder="تفاصيل المهمة..."
                  className="bg-zinc-50 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">المسؤول عن التنفيذ</label>
                <Input 
                  required 
                  value={assignedTo} 
                  onChange={e => setAssignedTo(e.target.value)} 
                  placeholder="مثال: قسم تقنية المعلومات"
                  className="bg-zinc-50 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">تاريخ الاستحقاق</label>
                <Input 
                  required 
                  type="date" 
                  value={dueDate} 
                  onChange={e => setDueDate(e.target.value)} 
                  className="bg-zinc-50 dark:bg-zinc-800"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <Button type="submit" className="flex-1 bg-violet-600 hover:bg-violet-700 text-white">
                  {editId ? 'حفظ التعديلات' : 'إضافة المهمة'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="flex-1">
                  إلغاء
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
