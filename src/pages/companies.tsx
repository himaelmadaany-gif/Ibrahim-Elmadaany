import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Plus, Building2, Edit, Trash2, X } from 'lucide-react';
import { useAppContext, Company } from '@/context/AppContext';

export function Companies() {
  const { companies, addCompany, updateCompany, deleteCompany, hasPermission } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  
  const [newCompany, setNewCompany] = useState({ name: '', description: '' });

  const canAdd = hasPermission('companies', 'add');
  const canEdit = hasPermission('companies', 'edit');
  const canDelete = hasPermission('companies', 'delete');

  const filteredCompanies = companies.filter(c => 
    c.name.includes(searchTerm) || (c.description && c.description.includes(searchTerm))
  );

  const handleAddCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.name) return;
    addCompany(newCompany);
    setIsAddModalOpen(false);
    setNewCompany({ name: '', description: '' });
  };

  const handleEditCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCompany) {
      updateCompany(editingCompany.id, editingCompany);
      setIsEditModalOpen(false);
      setEditingCompany(null);
    }
  };

  const handleDeleteCompany = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الشركة؟')) {
      deleteCompany(id);
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">الشركات التابعة</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">إدارة الشركات التابعة للشركة القابضة.</p>
        </div>
        <div className="flex items-center gap-2">
          {canAdd && (
            <Button onClick={() => setIsAddModalOpen(true)} className="bg-violet-600 hover:bg-violet-700 text-white group rounded-xl shadow-lg shadow-violet-500/20">
              <Plus className="h-4 w-4 ml-2 transition-transform duration-300 group-hover:rotate-90 group-hover:scale-125" />
              إضافة شركة
            </Button>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-800/50">
          <div className="relative w-full max-w-sm group/search">
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-zinc-400 dark:text-zinc-500 transition-colors duration-300 group-focus-within/search:text-violet-600 dark:group-focus-within/search:text-violet-400" />
            <Input 
              placeholder="البحث باسم الشركة..." 
              className="pr-9 bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 transition-all duration-300 focus:ring-2 focus:ring-violet-500/20 dark:text-white dark:placeholder:text-zinc-500 rounded-xl" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="text-sm text-zinc-500 dark:text-zinc-400">
            عرض <span className="font-bold text-zinc-900 dark:text-white">{filteredCompanies.length}</span> شركات
          </div>
        </div>
        
        <Table>
          <TableHeader>
            <TableRow className="bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 border-zinc-200 dark:border-zinc-800">
              <TableHead className="text-right dark:text-zinc-400">اسم الشركة</TableHead>
              <TableHead className="text-right dark:text-zinc-400">الوصف</TableHead>
              <TableHead className="text-left w-[120px] dark:text-zinc-400"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCompanies.map((company) => (
              <TableRow key={company.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors border-zinc-200 dark:border-zinc-800">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 flex items-center justify-center font-bold text-sm shadow-sm">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div className="font-bold text-zinc-900 dark:text-white">{company.name}</div>
                  </div>
                </TableCell>
                <TableCell className="text-zinc-600 dark:text-zinc-400">{company.description || 'لا يوجد وصف'}</TableCell>
                <TableCell className="text-left">
                  <div className="flex items-center justify-end gap-2">
                    {canEdit && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-zinc-500 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 rounded-lg"
                        onClick={() => {
                          setEditingCompany(company);
                          setIsEditModalOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}
                    {canDelete && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-zinc-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg"
                        onClick={() => handleDeleteCompany(company.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filteredCompanies.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="h-32 text-center text-zinc-500 dark:text-zinc-400">
                  لا توجد شركات مطابقة للبحث
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">إضافة شركة تابعة</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsAddModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6">
              <form id="add-company-form" onSubmit={handleAddCompany} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">اسم الشركة</label>
                  <Input required value={newCompany.name} onChange={e => setNewCompany({...newCompany, name: e.target.value})} placeholder="مثال: شركة التقنية الحديثة" className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الوصف (اختياري)</label>
                  <Input value={newCompany.description} onChange={e => setNewCompany({...newCompany, description: e.target.value})} placeholder="وصف نشاط الشركة..." className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
              </form>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)} className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">إلغاء</Button>
              <Button type="submit" form="add-company-form" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20">حفظ الشركة</Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && editingCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-zinc-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">تعديل بيانات الشركة</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsEditModalOpen(false)} className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
              </Button>
            </div>
            <div className="p-6">
              <form id="edit-company-form" onSubmit={handleEditCompany} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">اسم الشركة</label>
                  <Input required value={editingCompany.name} onChange={e => setEditingCompany({...editingCompany, name: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">الوصف (اختياري)</label>
                  <Input value={editingCompany.description || ''} onChange={e => setEditingCompany({...editingCompany, description: e.target.value})} className="dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-xl" />
                </div>
              </form>
            </div>
            <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)} className="dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 rounded-xl">إلغاء</Button>
              <Button type="submit" form="edit-company-form" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20">حفظ التعديلات</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
