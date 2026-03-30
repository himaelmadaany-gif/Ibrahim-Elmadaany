import React, { useState, useRef, useMemo } from 'react';
import { FileSignature, AlertCircle, Archive, Download, Plus, Search, Filter, CheckCircle, Clock, Edit, Trash2, XCircle, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { useAppContext } from '@/context/AppContext';
import * as XLSX from 'xlsx';

const initialContracts: any[] = [];

export function Contracts() {
  const { employees, contracts, addContract, updateContract, deleteContract } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: 'الكل',
    type: 'الكل',
    signed: 'الكل'
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredContracts = useMemo(() => {
    return contracts.filter(c => {
      const matchesSearch = c.employeeName.includes(searchTerm) || c.id.includes(searchTerm);
      const matchesStatus = filters.status === 'الكل' || c.status === filters.status;
      const matchesType = filters.type === 'الكل' || c.type === filters.type;
      const matchesSigned = filters.signed === 'الكل' || 
        (filters.signed === 'موقع' && c.signed) || 
        (filters.signed === 'غير موقع' && !c.signed);
      
      return matchesSearch && matchesStatus && matchesType && matchesSigned;
    });
  }, [contracts, searchTerm, filters]);

  const handleExport = () => {
    const exportData = filteredContracts.map(c => ({
      'رقم العقد': c.id,
      'معرف الموظف': c.employeeId,
      'اسم الموظف': c.employeeName,
      'نوع العقد': c.type,
      'تاريخ البداية': c.startDate,
      'تاريخ النهاية': c.endDate,
      'الحالة': c.status,
      'موقع': c.signed ? 'نعم' : 'لا'
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "العقود");
    XLSX.writeFile(wb, "contracts_export.xlsx");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        data.forEach((row: any) => {
          addContract({
            employeeId: row['معرف الموظف'] || '',
            employeeName: row['اسم الموظف'] || 'غير معروف',
            type: row['نوع العقد'] || 'سنوي',
            startDate: row['تاريخ البداية'] || new Date().toISOString().split('T')[0],
            endDate: row['تاريخ النهاية'] || '-',
            status: row['الحالة'] || 'ساري',
            signed: row['موقع'] === 'نعم' || row['موقع'] === true
          });
        });

        if (fileInputRef.current) fileInputRef.current.value = '';
      } catch (error) {
        console.error("Error importing file:", error);
        alert("حدث خطأ أثناء استيراد الملف. يرجى التأكد من صيغة الملف.");
      }
    };
    reader.readAsBinaryString(file);
  };

  const [editingContract, setEditingContract] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newContract, setNewContract] = useState<any>({
    employeeId: '',
    employeeName: '',
    type: 'سنوي',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    status: 'ساري',
    signed: false
  });

  const handleDelete = () => {
    if (deletingId) {
      deleteContract(deletingId);
      setDeletingId(null);
    }
  };

  const handleSaveEdit = () => {
    if (editingContract) {
      updateContract(editingContract.id, editingContract);
      setEditingContract(null);
    }
  };

  const handleAddContract = () => {
    if (newContract.employeeId && newContract.type && newContract.startDate) {
      const emp = employees.find(e => e.id === newContract.employeeId);
      addContract({
        employeeId: newContract.employeeId,
        employeeName: emp ? emp.name : newContract.employeeName || '',
        type: newContract.type,
        startDate: newContract.startDate,
        endDate: newContract.endDate || '-',
        status: newContract.status || 'ساري',
        signed: newContract.signed || false
      });
      setIsAddModalOpen(false);
      setNewContract({
        employeeId: '',
        employeeName: '',
        type: 'سنوي',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        status: 'ساري',
        signed: false
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ساري':
        return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30">ساري</span>;
      case 'ينتهي قريباً':
        return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> ينتهي قريباً</span>;
      case 'منتهي':
        return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-400 border border-red-200 dark:border-red-500/30">منتهي</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">{status}</span>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500" dir="rtl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <FileSignature className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
            إدارة العقود
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            أرشفة رقمية، توقيع إلكتروني، ومتابعة تواريخ انتهاء العقود لتقليل المخاطر القانونية.
          </p>
        </div>
        <div className="flex gap-2">
          <input 
            type="file" 
            accept=".xlsx, .xls" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleImport}
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="dark:border-slate-700 dark:text-slate-300">
            <Upload className="h-4 w-4 ml-2" />
            استيراد
          </Button>
          <Button variant="outline" onClick={handleExport} className="dark:border-slate-700 dark:text-slate-300">
            <Download className="h-4 w-4 ml-2" />
            تصدير
          </Button>
          <Button onClick={() => setIsAddModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-md">
            <Plus className="h-4 w-4 ml-2" />
            عقد جديد
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center">
            <CheckCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">عقود سارية</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{contracts.filter(c => c.status === 'ساري').length}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-amber-100 dark:bg-amber-500/20 flex items-center justify-center">
            <Clock className="h-6 w-6 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">تنتهي قريباً (خلال 30 يوم)</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{contracts.filter(c => c.status === 'ينتهي قريباً').length}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center">
            <FileSignature className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">بانتظار التوقيع</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{contracts.filter(c => !c.signed).length}</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
          <div className="relative w-full sm:w-72">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="بحث عن موظف أو رقم العقد..." 
              className="pr-9 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" onClick={() => setIsFilterModalOpen(true)} className="w-full sm:w-auto dark:border-slate-700 dark:text-slate-300">
            <Filter className="h-4 w-4 ml-2" />
            تصفية
          </Button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-900/50">
              <TableRow>
                <TableHead className="text-right">رقم العقد</TableHead>
                <TableHead className="text-right">الموظف</TableHead>
                <TableHead className="text-right">نوع العقد</TableHead>
                <TableHead className="text-right">تاريخ البداية</TableHead>
                <TableHead className="text-right">تاريخ النهاية</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-right">التوقيع</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredContracts.map((contract) => (
                <TableRow key={contract.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <TableCell className="font-medium text-slate-900 dark:text-white">{contract.id}</TableCell>
                  <TableCell>{contract.employeeName}</TableCell>
                  <TableCell>{contract.type}</TableCell>
                  <TableCell>{contract.startDate}</TableCell>
                  <TableCell>{contract.endDate}</TableCell>
                  <TableCell>{getStatusBadge(contract.status)}</TableCell>
                  <TableCell>
                    {contract.signed ? (
                      <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 text-sm"><CheckCircle className="w-4 h-4" /> موقّع</span>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1 text-sm"><Clock className="w-4 h-4" /> بانتظار التوقيع</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setEditingContract(contract)} className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-500/10">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeletingId(contract.id)} className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-500/10">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-500/10">
                        <Download className="h-4 w-4" />
                      </Button>
                      {!contract.signed && (
                        <Button variant="outline" size="sm" className="h-8 text-xs">
                          توقيع
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredContracts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-slate-500">لا توجد عقود مطابقة للبحث</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">إضافة عقد جديد</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الموظف</label>
                <select 
                  value={newContract.employeeId}
                  onChange={(e) => setNewContract({...newContract, employeeId: e.target.value})}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="">اختر الموظف...</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">نوع العقد</label>
                <select 
                  value={newContract.type}
                  onChange={(e) => setNewContract({...newContract, type: e.target.value})}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="سنوي">سنوي</option>
                  <option value="متعاون">متعاون</option>
                  <option value="متعاون مؤقت">متعاون مؤقت</option>
                  <option value="عمالة أجنبية">عمالة أجنبية</option>
                  <option value="متدرب">متدرب</option>
                  <option value="عقد عمل محدد المدة">عقد عمل محدد المدة</option>
                  <option value="عقد عمل غير محدد المدة">عقد عمل غير محدد المدة</option>
                  <option value="عقد فترة تجربة">عقد فترة تجربة</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">تاريخ البداية</label>
                  <Input 
                    type="date"
                    value={newContract.startDate} 
                    onChange={(e) => setNewContract({...newContract, startDate: e.target.value})}
                    className="rounded-xl" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">تاريخ النهاية</label>
                  <Input 
                    type="date"
                    value={newContract.endDate} 
                    onChange={(e) => setNewContract({...newContract, endDate: e.target.value})}
                    className="rounded-xl" 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الحالة</label>
                  <select 
                    value={newContract.status}
                    onChange={(e) => setNewContract({...newContract, status: e.target.value})}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="ساري">ساري</option>
                    <option value="ينتهي قريباً">ينتهي قريباً</option>
                    <option value="منتهي">منتهي</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 mt-8">
                  <input 
                    type="checkbox" 
                    id="signed-new"
                    checked={newContract.signed}
                    onChange={(e) => setNewContract({...newContract, signed: e.target.checked})}
                    className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                  />
                  <label htmlFor="signed-new" className="text-sm font-medium text-slate-700 dark:text-slate-300">تم التوقيع</label>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <Button onClick={handleAddContract} disabled={!newContract.employeeId || !newContract.type || !newContract.startDate} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl">حفظ</Button>
                <Button onClick={() => setIsAddModalOpen(false)} variant="outline" className="flex-1 rounded-xl">إلغاء</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingContract && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">تعديل العقد</h3>
              <button onClick={() => setEditingContract(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الموظف</label>
                <select 
                  value={editingContract.employeeId || ''}
                  onChange={(e) => {
                    const emp = employees.find(emp => emp.id === e.target.value);
                    setEditingContract({...editingContract, employeeId: e.target.value, employeeName: emp ? emp.name : editingContract.employeeName});
                  }}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="">اختر الموظف...</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">نوع العقد</label>
                <select 
                  value={editingContract.type}
                  onChange={(e) => setEditingContract({...editingContract, type: e.target.value})}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="سنوي">سنوي</option>
                  <option value="متعاون">متعاون</option>
                  <option value="متعاون مؤقت">متعاون مؤقت</option>
                  <option value="عمالة أجنبية">عمالة أجنبية</option>
                  <option value="متدرب">متدرب</option>
                  <option value="عقد عمل محدد المدة">عقد عمل محدد المدة</option>
                  <option value="عقد عمل غير محدد المدة">عقد عمل غير محدد المدة</option>
                  <option value="عقد فترة تجربة">عقد فترة تجربة</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">تاريخ البداية</label>
                  <Input 
                    type="date"
                    value={editingContract.startDate} 
                    onChange={(e) => setEditingContract({...editingContract, startDate: e.target.value})}
                    className="rounded-xl" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">تاريخ النهاية</label>
                  <Input 
                    type="text"
                    value={editingContract.endDate} 
                    onChange={(e) => setEditingContract({...editingContract, endDate: e.target.value})}
                    className="rounded-xl" 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الحالة</label>
                  <select 
                    value={editingContract.status}
                    onChange={(e) => setEditingContract({...editingContract, status: e.target.value})}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="ساري">ساري</option>
                    <option value="ينتهي قريباً">ينتهي قريباً</option>
                    <option value="منتهي">منتهي</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 mt-8">
                  <input 
                    type="checkbox" 
                    id="signed-edit"
                    checked={editingContract.signed}
                    onChange={(e) => setEditingContract({...editingContract, signed: e.target.checked})}
                    className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                  />
                  <label htmlFor="signed-edit" className="text-sm font-medium text-slate-700 dark:text-slate-300">تم التوقيع</label>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <Button onClick={handleSaveEdit} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl">حفظ التعديلات</Button>
                <Button onClick={() => setEditingContract(null)} variant="outline" className="flex-1 rounded-xl">إلغاء</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter Modal */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Filter className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                تصفية العقود
              </h3>
              <button onClick={() => setIsFilterModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الحالة</label>
                <select 
                  value={filters.status}
                  onChange={(e) => setFilters({...filters, status: e.target.value})}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="الكل">الكل</option>
                  <option value="ساري">ساري</option>
                  <option value="ينتهي قريباً">ينتهي قريباً</option>
                  <option value="منتهي">منتهي</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">نوع العقد</label>
                <select 
                  value={filters.type}
                  onChange={(e) => setFilters({...filters, type: e.target.value})}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="الكل">الكل</option>
                  <option value="سنوي">سنوي</option>
                  <option value="متعاون">متعاون</option>
                  <option value="متعاون مؤقت">متعاون مؤقت</option>
                  <option value="عمالة أجنبية">عمالة أجنبية</option>
                  <option value="متدرب">متدرب</option>
                  <option value="عقد عمل محدد المدة">عقد عمل محدد المدة</option>
                  <option value="عقد عمل غير محدد المدة">عقد عمل غير محدد المدة</option>
                  <option value="عقد فترة تجربة">عقد فترة تجربة</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">حالة التوقيع</label>
                <select 
                  value={filters.signed}
                  onChange={(e) => setFilters({...filters, signed: e.target.value})}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="الكل">الكل</option>
                  <option value="موقع">موقع</option>
                  <option value="غير موقع">غير موقع</option>
                </select>
              </div>
              <div className="pt-4 flex gap-3">
                <Button onClick={() => setIsFilterModalOpen(false)} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl">تطبيق الفلاتر</Button>
                <Button onClick={() => {
                  setFilters({ status: 'الكل', type: 'الكل', signed: 'الكل' });
                  setIsFilterModalOpen(false);
                }} variant="outline" className="flex-1 rounded-xl">إعادة ضبط</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-sm border border-slate-200 dark:border-slate-800 overflow-hidden p-6 text-center">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">تأكيد الحذف</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              هل أنت متأكد من رغبتك في حذف هذا العقد؟ لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="flex gap-3">
              <Button onClick={handleDelete} className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-xl">حذف</Button>
              <Button onClick={() => setDeletingId(null)} variant="outline" className="flex-1 rounded-xl">إلغاء</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
