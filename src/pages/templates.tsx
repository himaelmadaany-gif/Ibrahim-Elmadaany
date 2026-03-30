import React, { useState, useRef } from 'react';
import { 
  FileText, 
  Upload, 
  Download, 
  Trash2, 
  Search, 
  Filter,
  File,
  AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAppContext } from '@/context/AppContext';
import { cn } from '@/lib/utils';

export function Templates() {
  const { templates, addTemplate, deleteTemplate, currentUser, hasPermission } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('الكل');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [newTemplate, setNewTemplate] = useState({ title: '', description: '', category: 'عام' });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const canAdd = hasPermission('templates', 'add');
  const canDelete = hasPermission('templates', 'delete');

  const categories = ['الكل', 'عام', 'الموارد البشرية', 'المالية', 'العمليات', 'نماذج تقييم'];

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          template.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'الكل' || template.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setUploadError('يرجى اختيار ملف PDF فقط.');
        setSelectedFile(null);
        return;
      }
      // Check file size (limit to 700KB to fit in Firestore document safely)
      if (file.size > 700 * 1024) {
        setUploadError('حجم الملف كبير جداً. الحد الأقصى المسموح به هو 700 كيلوبايت.');
        setSelectedFile(null);
        return;
      }
      setUploadError(null);
      setSelectedFile(file);
    }
  };

  const handleUpload = () => {
    if (!selectedFile || !newTemplate.title) {
      setUploadError('يرجى إدخال عنوان النموذج واختيار ملف.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      
      addTemplate({
        title: newTemplate.title,
        description: newTemplate.description,
        category: newTemplate.category,
        fileData: base64String,
        fileName: selectedFile.name,
        uploadDate: new Date().toISOString(),
        uploadedBy: currentUser?.name || 'مستخدم'
      });

      setIsUploadModalOpen(false);
      setNewTemplate({ title: '', description: '', category: 'عام' });
      setSelectedFile(null);
      setUploadError(null);
    };
    reader.onerror = () => {
      setUploadError('حدث خطأ أثناء قراءة الملف.');
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDownload = (template: any) => {
    const link = document.createElement('a');
    link.href = template.fileData;
    link.download = template.fileName || `${template.title}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">نماذج العمل</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">إدارة وتحميل النماذج والسياسات المعتمدة في الشركة.</p>
        </div>
        {canAdd && (
          <Button 
            onClick={() => setIsUploadModalOpen(true)}
            className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-6 shadow-lg shadow-violet-500/20"
          >
            <Upload className="h-4 w-4 ml-2" />
            رفع نموذج جديد
          </Button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="البحث في النماذج..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-xl"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
          {categories.map(category => (
            <Button
              key={category}
              variant={filterCategory === category ? "default" : "outline"}
              onClick={() => setFilterCategory(category)}
              className={cn(
                "rounded-xl whitespace-nowrap",
                filterCategory === category 
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900" 
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
              )}
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredTemplates.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            <FileText className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-1">لا توجد نماذج</h3>
            <p className="text-slate-500 dark:text-slate-400">لم يتم العثور على نماذج عمل تطابق بحثك.</p>
          </div>
        ) : (
          filteredTemplates.map((template) => (
            <Card key={template.id} className="group overflow-hidden border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:shadow-xl transition-all duration-300 rounded-2xl flex flex-col">
              <CardHeader className="pb-4 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-800/20">
                <div className="flex justify-between items-start">
                  <div className="p-3 bg-violet-100 dark:bg-violet-900/30 rounded-xl text-violet-600 dark:text-violet-400">
                    <FileText className="h-6 w-6" />
                  </div>
                  <Badge variant="outline" className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                    {template.category}
                  </Badge>
                </div>
                <CardTitle className="mt-4 text-lg font-bold text-slate-900 dark:text-white line-clamp-1" title={template.title}>
                  {template.title}
                </CardTitle>
                <CardDescription className="text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 h-10">
                  {template.description || 'لا يوجد وصف متاح لهذا النموذج.'}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2 mb-4 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex justify-between">
                    <span>تاريخ الرفع:</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {new Date(template.uploadDate).toLocaleDateString('ar-LY')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>بواسطة:</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-[120px]">
                      {template.uploadedBy}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
                  <Button 
                    onClick={() => handleDownload(template)}
                    className="flex-1 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 rounded-xl"
                  >
                    <Download className="h-4 w-4 ml-2" />
                    تحميل
                  </Button>
                  {canDelete && (
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => deleteTemplate(template.id)}
                      className="shrink-0 text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 border-slate-200 dark:border-slate-700 rounded-xl"
                      title="حذف النموذج"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <Card className="w-full max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl overflow-hidden">
            <CardHeader className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">رفع نموذج عمل جديد</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">عنوان النموذج *</label>
                <Input 
                  value={newTemplate.title}
                  onChange={(e) => setNewTemplate({ ...newTemplate, title: e.target.value })}
                  placeholder="مثال: نموذج طلب إجازة"
                  className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">الوصف</label>
                <Input 
                  value={newTemplate.description}
                  onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
                  placeholder="وصف مختصر للنموذج..."
                  className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">التصنيف</label>
                <select 
                  value={newTemplate.category}
                  onChange={(e) => setNewTemplate({ ...newTemplate, category: e.target.value })}
                  className="w-full h-10 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                >
                  {categories.filter(c => c !== 'الكل').map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 pt-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">ملف النموذج (PDF) *</label>
                <div 
                  className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-6 text-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <File className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
                    {selectedFile ? selectedFile.name : 'انقر لاختيار ملف PDF'}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">الحد الأقصى للحجم: 700 كيلوبايت</p>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="application/pdf" 
                    className="hidden" 
                  />
                </div>
                {uploadError && (
                  <div className="flex items-center gap-2 text-rose-500 text-xs mt-2 bg-rose-50 dark:bg-rose-900/20 p-2 rounded-lg">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{uploadError}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button 
                  onClick={handleUpload}
                  disabled={!selectedFile || !newTemplate.title}
                  className="flex-1 bg-violet-600 hover:bg-violet-700 text-white rounded-xl"
                >
                  رفع النموذج
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setIsUploadModalOpen(false);
                    setUploadError(null);
                    setSelectedFile(null);
                  }}
                  className="flex-1 border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  إلغاء
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
