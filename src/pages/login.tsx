import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext, UserRole } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Lock, Mail, UserPlus } from 'lucide-react';

export function Login() {
  const { login, registeredUsers } = useAppContext();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // First check registered users
    const user = registeredUsers.find(u => u.email === email);
    // Since we don't store passwords, we'll just accept any password for registered users for this demo
    // In a real app, you would verify the password
    if (user) {
      login(user);
      navigate('/');
      return;
    }

    // Fallback to mock authentication logic
    let role: UserRole = 'Employee';
    let name = 'موظف';

    if (email === 'admin@company.com' && password === 'admin') {
      role = 'Admin';
      name = 'مدير النظام';
    } else if (email === 'hr@company.com' && password === 'hr') {
      role = 'HR';
      name = 'مدير الموارد البشرية';
    } else if (email === 'manager@company.com' && password === 'manager') {
      role = 'Manager';
      name = 'مدير قسم';
    } else if (email === 'employee@company.com' && password === 'employee') {
      role = 'Employee';
      name = 'أحمد خالد';
    } else {
      setError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
      return;
    }

    login({ id: 'USR-' + Math.floor(Math.random() * 1000), name, email, role });
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4" dir="rtl">
      <Card className="w-full max-w-md shadow-lg border-slate-200">
        <CardHeader className="space-y-1 text-center pb-6">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Lock className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900">تسجيل الدخول</CardTitle>
          <CardDescription>أدخل بيانات الاعتماد للوصول إلى نظام الموارد البشرية</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200 text-center">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-3 top-2.5 h-5 w-5 text-slate-400" />
                <Input 
                  type="email" 
                  placeholder="admin@company.com" 
                  className="pr-10 text-left" 
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700">كلمة المرور</label>
              </div>
              <div className="relative">
                <Lock className="absolute right-3 top-2.5 h-5 w-5 text-slate-400" />
                <Input 
                  type="password" 
                  placeholder="••••••••" 
                  className="pr-10 text-left" 
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white h-11 text-base mt-2">
              دخول
            </Button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600">
              ليس لديك حساب؟{' '}
              <Link to="/register" className="font-medium text-indigo-600 hover:text-indigo-500">
                إنشاء حساب جديد
              </Link>
            </p>
          </div>

          <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-500 space-y-2">
            <p className="font-semibold text-slate-700">حسابات تجريبية:</p>
            <div className="grid grid-cols-2 gap-2">
              <div><span className="font-medium">Admin:</span> admin@company.com / admin</div>
              <div><span className="font-medium">HR:</span> hr@company.com / hr</div>
              <div><span className="font-medium">Manager:</span> manager@company.com / manager</div>
              <div><span className="font-medium">Employee:</span> employee@company.com / employee</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
