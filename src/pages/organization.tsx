import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Building2, UserCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppContext } from '@/context/AppContext';

// Mock data for Organization Chart
const orgData = {
  id: 'ORG-1',
  name: 'الرئيس التنفيذي',
  role: 'CEO',
  employee: 'أحمد عبدالله',
  count: 1245,
  children: [
    {
      id: 'ORG-2',
      name: 'إدارة الهندسة',
      role: 'CTO',
      employee: 'سالم محمد',
      count: 450,
      children: [
        { id: 'ORG-2-1', name: 'تطوير الواجهات', role: 'Team Lead', employee: 'خالد يوسف', count: 120 },
        { id: 'ORG-2-2', name: 'تطوير النظم', role: 'Team Lead', employee: 'عمر حسن', count: 150 },
        { id: 'ORG-2-3', name: 'البنية التحتية', role: 'Team Lead', employee: 'فيصل علي', count: 180 },
      ]
    },
    {
      id: 'ORG-3',
      name: 'إدارة المبيعات',
      role: 'CSO',
      employee: 'سارة العتيبي',
      count: 320,
      children: [
        { id: 'ORG-3-1', name: 'مبيعات الشركات', role: 'Manager', employee: 'نورة سعد', count: 150 },
        { id: 'ORG-3-2', name: 'مبيعات الأفراد', role: 'Manager', employee: 'محمد خالد', count: 170 },
      ]
    },
    {
      id: 'ORG-4',
      name: 'الموارد البشرية',
      role: 'CHRO',
      employee: 'ليلى حسن',
      count: 45,
      children: [
        { id: 'ORG-4-1', name: 'التوظيف', role: 'Manager', employee: 'فهد عبدالله', count: 15 },
        { id: 'ORG-4-2', name: 'شؤون الموظفين', role: 'Manager', employee: 'مريم علي', count: 30 },
      ]
    }
  ]
};

const OrgNode = ({ node, level = 0 }: { node: any, level?: number }) => {
  const [isExpanded, setIsExpanded] = React.useState(true);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="flex flex-col items-center">
      <div 
        className={cn(
          "relative flex flex-col items-center p-4 rounded-xl border-2 transition-all duration-300 w-64",
          level === 0 ? "border-indigo-500 bg-indigo-50 shadow-md" : 
          level === 1 ? "border-emerald-500 bg-emerald-50" : 
          "border-slate-200 bg-white hover:border-slate-300"
        )}
      >
        <div className="flex items-center gap-3 w-full mb-3">
          <div className={cn(
            "p-2 rounded-lg shrink-0",
            level === 0 ? "bg-indigo-100 text-indigo-600" : 
            level === 1 ? "bg-emerald-100 text-emerald-600" : 
            "bg-slate-100 text-slate-600"
          )}>
            {level === 0 ? <Building2 className="h-5 w-5" /> : <UserCircle className="h-5 w-5" />}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-slate-900 truncate text-sm">{node.name}</h3>
            <p className="text-xs text-slate-500 truncate">{node.role}</p>
          </div>
        </div>
        
        <div className="w-full pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
          <span className="text-slate-600 font-medium">{node.employee}</span>
          <span className="flex items-center text-slate-500 bg-white/50 px-2 py-1 rounded-md">
            <Users className="h-3 w-3 ml-1" /> {node.count}
          </span>
        </div>

        {hasChildren && (
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-white border border-slate-200 rounded-full p-1 shadow-sm hover:bg-slate-50 transition-colors z-10"
          >
            {isExpanded ? <ChevronUp className="h-3 w-3 text-slate-500" /> : <ChevronDown className="h-3 w-3 text-slate-500" />}
          </button>
        )}
      </div>

      {hasChildren && isExpanded && (
        <div className="relative flex flex-col items-center pt-6">
          {/* Vertical Line from parent */}
          <div className="absolute top-0 w-px h-6 bg-slate-300"></div>
          
          {/* Horizontal Line connecting children */}
          <div className="absolute top-6 h-px bg-slate-300" 
               style={{ 
                 width: `calc(100% - ${100 / node.children.length}%)`,
               }}>
          </div>

          <div className="flex gap-8 relative pt-6">
            {node.children.map((child: any, idx: number) => (
              <div key={`${child.id}-${idx}`} className="relative flex flex-col items-center">
                {/* Vertical Line to child */}
                <div className="absolute -top-6 w-px h-6 bg-slate-300"></div>
                <OrgNode node={child} level={level + 1} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export function Organization() {
  const { employees, departments, companies } = useAppContext();

  // Helper to build tree from flat employee list
  const buildOrgTree = () => {
    const ceo = employees.find(e => e.role.includes('رئيس تنفيذي') || e.role.includes('مدير عام')) || employees[0];
    
    // Build companies level
    const companyNodes = companies.map(company => {
      const companyEmps = employees.filter(e => e.companyId === company.id);
      
      // Build departments level within this company
      const companyDepts = departments.filter(d => d.companyId === company.id).map(dept => {
        const deptEmps = companyEmps.filter(e => e.department === dept.name);
        const manager = dept.managerId ? employees.find(e => e.id === dept.managerId) : null;
        
        return {
          id: `${company.id}-${dept.id}`,
          name: `إدارة ${dept.name}`,
          role: manager ? manager.role : 'مدير إدارة',
          employee: manager ? manager.name : 'غير محدد',
          count: deptEmps.length,
          children: []
        };
      });

      return {
        id: company.id,
        name: company.name,
        role: 'شركة تابعة',
        employee: company.manager || 'غير محدد',
        count: companyEmps.length,
        children: companyDepts
      };
    });

    // Employees without a company
    const unassignedEmps = employees.filter(e => !e.companyId);
    if (unassignedEmps.length > 0 || departments.some(d => !d.companyId)) {
      const unassignedDepts = departments.filter(d => !d.companyId).map(dept => {
        const deptEmps = unassignedEmps.filter(e => e.department === dept.name);
        const manager = dept.managerId ? employees.find(e => e.id === dept.managerId) : null;
        
        return {
          id: `unassigned-${dept.id}`,
          name: `إدارة ${dept.name}`,
          role: manager ? manager.role : 'مدير إدارة',
          employee: manager ? manager.name : 'غير محدد',
          count: deptEmps.length,
          children: []
        };
      });

      if (unassignedDepts.length > 0) {
        companyNodes.push({
          id: 'unassigned-company',
          name: 'المركز الرئيسي',
          role: 'إدارة عامة',
          employee: 'غير محدد',
          count: unassignedEmps.length,
          children: unassignedDepts
        });
      }
    }

    return {
      id: 'ORG-1',
      name: 'الرئيس التنفيذي',
      role: ceo ? ceo.role : 'CEO',
      employee: ceo ? ceo.name : 'غير محدد',
      count: employees.length,
      children: companyNodes
    };
  };

  const dynamicOrgData = buildOrgTree();

  return (
    <div className="space-y-6 animate-in fade-in duration-300" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">الهيكل التنظيمي</h1>
        <p className="text-sm text-slate-500 mt-1">مخطط تفاعلي يوضح التسلسل الإداري وتوزيع الموظفين.</p>
      </div>

      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardContent className="p-8 overflow-x-auto min-h-[600px] flex justify-center bg-slate-50/50">
          <div className="min-w-max py-8">
            <OrgNode node={dynamicOrgData} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
