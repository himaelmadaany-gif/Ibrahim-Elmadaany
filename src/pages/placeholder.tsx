import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Construction } from 'lucide-react';

export function PlaceholderPage({ title, description }: { title: string, description: string }) {
  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="text-sm text-slate-500 mt-1">{description}</p>
      </div>

      <Card className="border-dashed border-2 border-slate-200 bg-slate-50/50">
        <CardContent className="flex flex-col items-center justify-center py-24 text-center">
          <div className="rounded-full bg-indigo-100 p-4 mb-4">
            <Construction className="h-8 w-8 text-indigo-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">قيد التطوير</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            هذه الوحدة قيد التطوير حالياً. ستتضمن ميزات شاملة لإدارة {title.toLowerCase()}.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
