import React, { useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { FileDown, Loader2, Users, Building2, Calendar, Clock, BarChart3 } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

type ReportType = 'stats' | 'employees' | 'departments' | 'leaves' | 'attendance' | null;

export function PdfExport() {
  const { employees, departments, attendance, leaveRequests } = useAppContext();
  const [isExporting, setIsExporting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeReport, setActiveReport] = useState<ReportType>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeReport && isExporting) {
      generatePdf();
    }
  }, [activeReport, isExporting]);

  const handleExportClick = (type: ReportType) => {
    setMenuOpen(false);
    setActiveReport(type);
    setIsExporting(true);
  };

  const generatePdf = async () => {
    if (!reportRef.current || !activeReport) return;
    
    try {
      // Small delay to ensure React has rendered the active report
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const canvas = await html2canvas(reportRef.current, { 
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      let heightLeft = pdfHeight;
      let position = 0;
      const pageHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
      }
      
      const reportNames = {
        'stats': 'إحصائيات_عامة',
        'employees': 'قائمة_الموظفين',
        'departments': 'الأقسام',
        'leaves': 'طلبات_الإجازة',
        'attendance': 'سجلات_الحضور'
      };
      
      pdf.save(`تقرير_${reportNames[activeReport]}_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Error generating PDF', error);
    } finally {
      setIsExporting(false);
      setActiveReport(null);
    }
  };

  const renderReportContent = () => {
    switch (activeReport) {
      case 'stats':
        return (
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px', color: '#1e293b' }}>إحصائيات عامة</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              <div style={{ padding: '24px', backgroundColor: '#f8fafc', borderRadius: '8px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#4f46e5' }}>{employees.length}</div>
                <div style={{ fontSize: '16px', color: '#475569', marginTop: '8px' }}>إجمالي الموظفين</div>
              </div>
              <div style={{ padding: '24px', backgroundColor: '#f8fafc', borderRadius: '8px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#4f46e5' }}>{departments.length}</div>
                <div style={{ fontSize: '16px', color: '#475569', marginTop: '8px' }}>الأقسام</div>
              </div>
              <div style={{ padding: '24px', backgroundColor: '#f8fafc', borderRadius: '8px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#4f46e5' }}>{leaveRequests.length}</div>
                <div style={{ fontSize: '16px', color: '#475569', marginTop: '8px' }}>طلبات الإجازة</div>
              </div>
              <div style={{ padding: '24px', backgroundColor: '#f8fafc', borderRadius: '8px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#4f46e5' }}>{attendance.length}</div>
                <div style={{ fontSize: '16px', color: '#475569', marginTop: '8px' }}>سجلات الحضور</div>
              </div>
            </div>
          </div>
        );
      case 'employees':
        return (
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px', color: '#1e293b' }}>قائمة الموظفين</h2>
            <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse', border: '1px solid #e2e8f0' }}>
              <thead>
                <tr style={{ backgroundColor: '#f1f5f9' }}>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>الاسم</th>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>المسمى الوظيفي</th>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>القسم</th>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>تاريخ الانضمام</th>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp, index) => (
                  <tr key={`${emp.id}-${index}`}>
                    <td style={{ border: '1px solid #e2e8f0', padding: '10px' }}>{emp.name}</td>
                    <td style={{ border: '1px solid #e2e8f0', padding: '10px' }}>{emp.role}</td>
                    <td style={{ border: '1px solid #e2e8f0', padding: '10px' }}>{emp.department}</td>
                    <td style={{ border: '1px solid #e2e8f0', padding: '10px', direction: 'ltr', textAlign: 'right' }}>{emp.joinDate}</td>
                    <td style={{ border: '1px solid #e2e8f0', padding: '10px' }}>{emp.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 'departments':
        return (
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px', color: '#1e293b' }}>الأقسام</h2>
            <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse', border: '1px solid #e2e8f0' }}>
              <thead>
                <tr style={{ backgroundColor: '#f1f5f9' }}>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>اسم القسم</th>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>المدير</th>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>عدد الموظفين</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dept, index) => {
                  const manager = employees.find(e => e.id === dept.managerId);
                  const count = employees.filter(e => e.department === dept.name).length;
                  return (
                    <tr key={`${dept.id}-${index}`}>
                      <td style={{ border: '1px solid #e2e8f0', padding: '10px' }}>{dept.name}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '10px' }}>{manager ? manager.name : 'غير محدد'}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '10px' }}>{count}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        );
      case 'leaves':
        return (
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px', color: '#1e293b' }}>طلبات الإجازة</h2>
            <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse', border: '1px solid #e2e8f0' }}>
              <thead>
                <tr style={{ backgroundColor: '#f1f5f9' }}>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>الموظف</th>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>نوع الإجازة</th>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>من</th>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>إلى</th>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {leaveRequests.map((req, index) => {
                  const emp = employees.find(e => e.id === req.employeeId);
                  return (
                    <tr key={`${req.id}-${index}`}>
                      <td style={{ border: '1px solid #e2e8f0', padding: '10px' }}>{emp?.name || 'غير معروف'}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '10px' }}>
                        {req.type === 'annual' ? 'سنوية' : req.type === 'sick' ? 'مرضية' : 'غير مدفوعة'}
                      </td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '10px', direction: 'ltr', textAlign: 'right' }}>{req.startDate}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '10px', direction: 'ltr', textAlign: 'right' }}>{req.endDate}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '10px' }}>
                        {req.status === 'approved' ? 'مقبولة' : req.status === 'rejected' ? 'مرفوضة' : 'قيد الانتظار'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        );
      case 'attendance':
        return (
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px', color: '#1e293b' }}>سجلات الحضور</h2>
            <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse', border: '1px solid #e2e8f0' }}>
              <thead>
                <tr style={{ backgroundColor: '#f1f5f9' }}>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>الموظف</th>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>التاريخ</th>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>وقت الحضور</th>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>وقت الانصراف</th>
                  <th style={{ border: '1px solid #e2e8f0', padding: '10px', textAlign: 'right', fontWeight: 'bold' }}>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((rec, index) => {
                  const emp = employees.find(e => e.id === rec.employeeId);
                  return (
                    <tr key={`${rec.id}-${index}`}>
                      <td style={{ border: '1px solid #e2e8f0', padding: '10px' }}>{emp?.name || 'غير معروف'}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '10px', direction: 'ltr', textAlign: 'right' }}>{rec.date}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '10px', direction: 'ltr', textAlign: 'right' }}>{rec.checkIn}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '10px', direction: 'ltr', textAlign: 'right' }}>{rec.checkOut || '-'}</td>
                      <td style={{ border: '1px solid #e2e8f0', padding: '10px' }}>
                        {rec.status === 'present' ? 'حاضر' : rec.status === 'absent' ? 'غائب' : rec.status === 'late' ? 'متأخر' : 'نصف يوم'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="relative">
      <Button 
        onClick={() => setMenuOpen(!menuOpen)} 
        disabled={isExporting}
        variant="ghost" 
        size="icon"
        className="text-zinc-500 hover:text-violet-600 dark:text-zinc-400 dark:hover:text-violet-400 transition-all duration-300 hover:-translate-y-1 active:scale-90 rounded-lg"
        aria-label="تصدير التقارير"
        title="تصدير التقارير"
      >
        {isExporting ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileDown className="h-5 w-5" />}
      </Button>

      {menuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
          <div className="absolute left-0 mt-2 w-56 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl z-50 animate-in fade-in slide-in-from-top-2 overflow-hidden">
            <div className="p-3 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/50">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">تصدير التقارير (PDF)</h3>
            </div>
            <div className="p-1">
              <button
                onClick={() => handleExportClick('stats')}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-violet-50 dark:hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-400 rounded-lg transition-colors text-right"
              >
                <BarChart3 className="h-4 w-4" />
                تقرير الإحصائيات العامة
              </button>
              <button
                onClick={() => handleExportClick('employees')}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-violet-50 dark:hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-400 rounded-lg transition-colors text-right"
              >
                <Users className="h-4 w-4" />
                تقرير قائمة الموظفين
              </button>
              <button
                onClick={() => handleExportClick('departments')}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-violet-50 dark:hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-400 rounded-lg transition-colors text-right"
              >
                <Building2 className="h-4 w-4" />
                تقرير الأقسام
              </button>
              <button
                onClick={() => handleExportClick('leaves')}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-violet-50 dark:hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-400 rounded-lg transition-colors text-right"
              >
                <Calendar className="h-4 w-4" />
                تقرير طلبات الإجازة
              </button>
              <button
                onClick={() => handleExportClick('attendance')}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-violet-50 dark:hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-400 rounded-lg transition-colors text-right"
              >
                <Clock className="h-4 w-4" />
                تقرير سجلات الحضور
              </button>
            </div>
          </div>
        </>
      )}

      {/* Hidden Report Template for PDF Generation */}
      {activeReport && (
        <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
          <div ref={reportRef} style={{ padding: '40px', backgroundColor: '#ffffff', color: '#000000', width: '800px', direction: 'rtl', fontFamily: 'Arial, sans-serif' }}>
            <div style={{ textAlign: 'center', marginBottom: '40px', borderBottom: '2px solid #4f46e5', paddingBottom: '20px' }}>
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#4338ca', marginBottom: '12px' }}>
                {activeReport === 'stats' && 'تقرير الإحصائيات العامة'}
                {activeReport === 'employees' && 'تقرير قائمة الموظفين'}
                {activeReport === 'departments' && 'تقرير الأقسام'}
                {activeReport === 'leaves' && 'تقرير طلبات الإجازة'}
                {activeReport === 'attendance' && 'تقرير سجلات الحضور'}
              </h1>
              <p style={{ color: '#64748b', fontSize: '16px' }}>تاريخ استخراج التقرير: {new Date().toLocaleDateString('ar-SA')}</p>
            </div>
            
            {renderReportContent()}

            <div style={{ textAlign: 'center', fontSize: '14px', color: '#64748b', marginTop: '48px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
              تم إنشاء هذا التقرير بواسطة نظام HR Analytics Pro
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
