import React from 'react';
import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Clock, LogOut } from 'lucide-react';

export function PendingApproval() {
  const { logout } = useAppContext();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4" dir="rtl">
      <Card className="w-full max-w-md shadow-lg border-slate-200 text-center">
        <CardHeader className="space-y-1 pb-6">
          <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Clock className="h-8 w-8 text-amber-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900">في انتظار الموافقة</CardTitle>
          <CardDescription>حسابك قيد المراجعة من قبل مسؤول النظام</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-slate-600">
            لقد تم تسجيل حسابك بنجاح، ولكن يتطلب الأمر موافقة المسؤول قبل أن تتمكن من الوصول إلى النظام. يرجى المحاولة لاحقاً أو التواصل مع الإدارة.
          </p>
          <Button 
            onClick={logout} 
            variant="outline"
            className="w-full flex items-center justify-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            تسجيل الخروج
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
