import React, { useState } from 'react';
import { FileText, Plus, Search, Filter, ArrowUpRight, ArrowDownLeft, Calendar, File, Trash2, Edit, XCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

export default function Records() {
  const { theme, companyRecords, addCompanyRecord, updateCompanyRecord, deleteCompanyRecord } = useAppContext();
  const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>('incoming');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any | null>(null);

  const [formData, setFormData] = useState({
    type: 'incoming' as 'incoming' | 'outgoing',
    referenceNumber: '',
    date: new Date().toISOString().split('T')[0],
    entityName: '',
    subject: '',
    status: 'قيد المعالجة' as 'قيد المعالجة' | 'مكتمل' | 'مؤرشف' | 'ملغى',
    priority: 'عادي' as 'عادي' | 'هام' | 'عاجل',
    notes: ''
  });

  const filteredRecords = companyRecords.filter(record => 
    record.type === activeTab &&
    (record.subject.includes(searchTerm) || 
     record.referenceNumber.includes(searchTerm) || 
     record.entityName.includes(searchTerm))
  );

  const handleOpenModal = (record?: any) => {
    if (record) {
      setEditingRecord(record);
      setFormData({
        type: record.type,
        referenceNumber: record.referenceNumber,
        date: record.date,
        entityName: record.entityName,
        subject: record.subject,
        status: record.status,
        priority: record.priority,
        notes: record.notes || ''
      });
    } else {
      setEditingRecord(null);
      setFormData({
        type: activeTab,
        referenceNumber: `REF-${Math.floor(Math.random() * 10000)}`,
        date: new Date().toISOString().split('T')[0],
        entityName: '',
        subject: '',
        status: 'قيد المعالجة',
        priority: 'عادي',
        notes: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (editingRecord) {
      updateCompanyRecord(editingRecord.id, formData);
    } else {
      addCompanyRecord(formData);
    }
    setIsModalOpen(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'مكتمل': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'قيد المعالجة': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'مؤرشف': return 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400';
      case 'ملغى': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'عاجل': return 'text-red-600 dark:text-red-400';
      case 'هام': return 'text-amber-600 dark:text-amber-400';
      default: return 'text-zinc-600 dark:text-zinc-400';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" dir="rtl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <FileText className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            سجلات الصادر والوارد
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">إدارة وتتبع المراسلات والوثائق الرسمية للشركة</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm">
          <Plus className="h-4 w-4 ml-2" />
          إضافة سجل جديد
        </Button>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="border-b border-zinc-200 dark:border-zinc-800 p-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex bg-zinc-100 dark:bg-zinc-800/50 p-1 rounded-xl w-full md:w-auto">
            <button
              onClick={() => setActiveTab('incoming')}
              className={cn(
                "flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2",
                activeTab === 'incoming' 
                  ? "bg-white dark:bg-zinc-700 text-indigo-600 dark:text-indigo-400 shadow-sm" 
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              )}
            >
              <ArrowDownLeft className="h-4 w-4" />
              الوارد
            </button>
            <button
              onClick={() => setActiveTab('outgoing')}
              className={cn(
                "flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2",
                activeTab === 'outgoing' 
                  ? "bg-white dark:bg-zinc-700 text-indigo-600 dark:text-indigo-400 shadow-sm" 
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              )}
            >
              <ArrowUpRight className="h-4 w-4" />
              الصادر
            </button>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute right-3 top-2.5 h-4 w-4 text-zinc-400" />
              <Input 
                placeholder="بحث بالرقم الإشاري أو الموضوع..." 
                className="pr-9 rounded-xl border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" size="icon" className="rounded-xl border-zinc-200 dark:border-zinc-700">
              <Filter className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/50">
                <TableHead className="text-right font-medium text-zinc-500 dark:text-zinc-400">الرقم الإشاري</TableHead>
                <TableHead className="text-right font-medium text-zinc-500 dark:text-zinc-400">التاريخ</TableHead>
                <TableHead className="text-right font-medium text-zinc-500 dark:text-zinc-400">{activeTab === 'incoming' ? 'الجهة المرسلة' : 'الجهة المستقبلة'}</TableHead>
                <TableHead className="text-right font-medium text-zinc-500 dark:text-zinc-400">الموضوع</TableHead>
                <TableHead className="text-right font-medium text-zinc-500 dark:text-zinc-400">الأولوية</TableHead>
                <TableHead className="text-right font-medium text-zinc-500 dark:text-zinc-400">الحالة</TableHead>
                <TableHead className="text-right font-medium text-zinc-500 dark:text-zinc-400">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record) => (
                  <TableRow key={record.id} className="border-zinc-100 dark:border-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                    <TableCell className="font-medium text-zinc-900 dark:text-white">
                      {record.referenceNumber}
                    </TableCell>
                    <TableCell className="text-zinc-600 dark:text-zinc-400">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {record.date}
                      </div>
                    </TableCell>
                    <TableCell className="text-zinc-900 dark:text-white">
                      {record.entityName}
                    </TableCell>
                    <TableCell className="text-zinc-600 dark:text-zinc-400 max-w-xs truncate">
                      {record.subject}
                    </TableCell>
                    <TableCell>
                      <span className={cn("text-xs font-medium", getPriorityColor(record.priority))}>
                        {record.priority}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium", getStatusColor(record.status))}>
                        {record.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenModal(record)} className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteCompanyRecord(record.id)} className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-zinc-500 dark:text-zinc-400">
                    لا توجد سجلات مطابقة للبحث
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden" dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-zinc-100 dark:border-zinc-800">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
                {editingRecord ? 'تعديل السجل' : 'إضافة سجل جديد'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                <XCircle className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">نوع السجل</label>
                  <select 
                    className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value as any})}
                  >
                    <option value="incoming">وارد</option>
                    <option value="outgoing">صادر</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">الرقم الإشاري</label>
                  <Input 
                    value={formData.referenceNumber}
                    onChange={(e) => setFormData({...formData, referenceNumber: e.target.value})}
                    className="rounded-xl"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">التاريخ</label>
                  <Input 
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    className="rounded-xl"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    {formData.type === 'incoming' ? 'الجهة المرسلة' : 'الجهة المستقبلة'}
                  </label>
                  <Input 
                    value={formData.entityName}
                    onChange={(e) => setFormData({...formData, entityName: e.target.value})}
                    className="rounded-xl"
                    placeholder="اسم الجهة..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">الموضوع</label>
                <Input 
                  value={formData.subject}
                  onChange={(e) => setFormData({...formData, subject: e.target.value})}
                  className="rounded-xl"
                  placeholder="موضوع المراسلة..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">الحالة</label>
                  <select 
                    className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value as any})}
                  >
                    <option value="قيد المعالجة">قيد المعالجة</option>
                    <option value="مكتمل">مكتمل</option>
                    <option value="مؤرشف">مؤرشف</option>
                    <option value="ملغى">ملغى</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">الأولوية</label>
                  <select 
                    className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value as any})}
                  >
                    <option value="عادي">عادي</option>
                    <option value="هام">هام</option>
                    <option value="عاجل">عاجل</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">ملاحظات إضافية</label>
                <textarea 
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  className="w-full min-h-[100px] p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-y"
                  placeholder="أي ملاحظات أو تفاصيل إضافية..."
                />
              </div>
            </div>

            <div className="p-6 border-t border-zinc-100 dark:border-zinc-800 flex justify-end gap-3 bg-zinc-50 dark:bg-zinc-900/50">
              <Button variant="outline" onClick={() => setIsModalOpen(false)} className="rounded-xl">
                إلغاء
              </Button>
              <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl">
                {editingRecord ? 'حفظ التعديلات' : 'إضافة السجل'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
