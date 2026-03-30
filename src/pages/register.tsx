import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Lock, Mail, User } from 'lucide-react';

export function Register() {
  const { registerUser, login, registeredUsers } = useAppContext();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if email already exists
    if (registeredUsers.some(u => u.email === email)) {
      setError('البريد الإلكتروني مستخدم بالفعل');
      return;
    }

    // Create the user
    // First user is Admin, others are Employee by default
    const role = registeredUsers.length === 0 ? 'Admin' : 'Pending';
    const newUser = await registerUser({ name, email, role });
    
    // Automatically log them in
    login(newUser);
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4" dir="rtl">
      <Card className="w-full max-w-md shadow-lg border-slate-200">
        <CardHeader className="space-y-1 text-center pb-6">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <User className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900">إنشاء حساب جديد</CardTitle>
          <CardDescription>أدخل بياناتك لإنشاء حساب في نظام الموارد البشرية</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200 text-center">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">الاسم الكامل</label>
              <div className="relative">
                <User className="absolute right-3 top-2.5 h-5 w-5 text-slate-400" />
                <Input 
                  type="text" 
                  placeholder="أحمد خالد" 
                  className="pr-10" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-3 top-2.5 h-5 w-5 text-slate-400" />
                <Input 
                  type="email" 
                  placeholder="user@company.com" 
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
              إنشاء حساب
            </Button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600">
              لديك حساب بالفعل؟{' '}
              <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
                تسجيل الدخول
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
