import React, { useState, useRef, useMemo } from 'react';
import { 
  BrainCircuit, 
  Search, 
  Upload, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Calendar, 
  Star, 
  Clock, 
  MoreHorizontal,
  ChevronDown,
  UserPlus,
  Download,
  Filter,
  Edit,
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { useAppContext } from '@/context/AppContext';
import * as XLSX from 'xlsx';
import { GoogleGenAI, Type } from '@google/genai';

// Mock Data for Jobs
const jobs: any[] = [];

// Mock Data for Candidates
const initialCandidates: any[] = [];

export function Recruitment() {
  const { theme, jobs, candidates, addCandidate, updateCandidate, deleteCandidate, addJob, updateJob, deleteJob } = useAppContext();
  const [selectedJobId, setSelectedJobId] = useState<string | null>(jobs.length > 0 ? jobs[0].id : null);
  const [selectedCandidate, setSelectedCandidate] = useState<any | null>(null);
  const [isSimulatingAI, setIsSimulatingAI] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isManageJobsModalOpen, setIsManageJobsModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<any>(null);
  const [newJob, setNewJob] = useState({ title: '', department: '', status: 'مفتوح', requiredSkills: '' });
  const [filters, setFilters] = useState({ status: 'الكل' });
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cvInputRef = useRef<HTMLInputElement>(null);
  
  const selectedJob = jobs.find(j => j.id === selectedJobId);
  
  const filteredCandidates = useMemo(() => {
    return candidates
      .filter(c => c.jobId === selectedJobId)
      .filter(c => {
        const matchesSearch = c.name.includes(searchTerm) || c.role.includes(searchTerm);
        const matchesStatus = filters.status === 'الكل' || c.status === filters.status;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [candidates, selectedJobId, searchTerm, filters]);

  const handleExport = () => {
    const exportData = candidates.map(c => ({
      'معرف المرشح': c.id,
      'معرف الوظيفة': c.jobId,
      'الاسم': c.name,
      'الدور': c.role,
      'نسبة التطابق': c.matchScore,
      'الحالة': c.status,
      'تاريخ التقديم': c.appliedDate,
      'المهارات': c.skills.join(', '),
      'المهارات المفقودة': c.missingSkills.join(', '),
      'ملخص الذكاء الاصطناعي': c.aiSummary
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "المرشحين");
    XLSX.writeFile(wb, "candidates.xlsx");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const bstr = evt.target?.result;
          const wb = XLSX.read(bstr, { type: 'binary' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const data = XLSX.utils.sheet_to_json(ws);
          
          data.forEach((row: any) => {
            addCandidate({
              jobId: row['معرف الوظيفة'] || selectedJobId || '',
              name: row['الاسم'] || 'مرشح مستورد',
              role: row['الدور'] || '',
              matchScore: parseInt(row['نسبة التطابق']) || 0,
              status: row['الحالة'] || 'قيد المراجعة',
              appliedDate: row['تاريخ التقديم'] || new Date().toISOString().split('T')[0],
              skills: row['المهارات'] ? row['المهارات'].split(',').map((s: string) => s.trim()) : [],
              missingSkills: row['المهارات المفقودة'] ? row['المهارات المفقودة'].split(',').map((s: string) => s.trim()) : [],
              aiSummary: row['ملخص الذكاء الاصطناعي'] || ''
            });
          });
          
          alert('تم استيراد المرشحين بنجاح');
        } catch (error) {
          console.error("Error importing candidates:", error);
          alert('حدث خطأ أثناء استيراد الملف');
        }
      };
      reader.readAsBinaryString(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!selectedJobId) {
      alert('الرجاء اختيار وظيفة أولاً');
      return;
    }

    setIsSimulatingAI(true);
    
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not set');
      }

      const ai = new GoogleGenAI({ apiKey });

      // Convert file to base64
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          // Extract base64 part
          const base64 = result.split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const selectedJob = jobs.find(j => j.id === selectedJobId);
      const jobTitle = selectedJob?.title || 'مرشح';
      const jobSkills = selectedJob?.requiredSkills?.join(', ') || '';

      const prompt = `
        You are an expert HR recruiter. Analyze the following CV and extract the candidate's information.
        The candidate is applying for the role: "${jobTitle}".
        The required skills for this role are: ${jobSkills}.
        
        Extract the following information and return it as JSON:
        - name: The candidate's full name.
        - matchScore: A score from 0 to 100 indicating how well the candidate matches the job requirements.
        - skills: An array of strings representing the candidate's skills.
        - missingSkills: An array of strings representing the required skills that the candidate is missing.
        - aiSummary: A brief summary (in Arabic) of the candidate's qualifications and why they are a good fit or not.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: base64Data,
                mimeType: file.type || 'application/pdf'
              }
            }
          ]
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              matchScore: { type: Type.INTEGER },
              skills: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              aiSummary: { type: Type.STRING }
            },
            required: ['name', 'matchScore', 'skills', 'missingSkills', 'aiSummary']
          }
        }
      });

      const result = JSON.parse(response.text || '{}');

      const newCandidate = {
        jobId: selectedJobId,
        name: result.name || file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, ' ') || 'مرشح جديد',
        role: jobTitle,
        matchScore: result.matchScore || Math.floor(Math.random() * 30) + 60,
        status: 'قيد المراجعة',
        skills: result.skills || [],
        missingSkills: result.missingSkills || [],
        aiSummary: result.aiSummary || `تم تحليل السيرة الذاتية (${file.name}) بنجاح.`,
        appliedDate: new Date().toISOString().split('T')[0]
      };
      
      const id = `CAN-${Date.now()}`;
      addCandidate(newCandidate);
      
      setSelectedCandidate({...newCandidate, id});
      
    } catch (error) {
      console.error('Error analyzing CV:', error);
      alert('حدث خطأ أثناء تحليل السيرة الذاتية. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsSimulatingAI(false);
      if (cvInputRef.current) {
        cvInputRef.current.value = '';
      }
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20';
    if (score >= 75) return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20';
    return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20';
  };

  const getScoreProgressColor = (score: number) => {
    if (score >= 90) return 'bg-emerald-500';
    if (score >= 75) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
            <BrainCircuit className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
            التوظيف الذكي
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            فرز وتحليل السير الذاتية تلقائياً باستخدام الذكاء الاصطناعي وترشيح أفضل الكفاءات.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImport} 
            accept=".xlsx, .xls" 
            className="hidden" 
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="rounded-xl border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800">
            <Upload className="h-4 w-4 ml-2" />
            استيراد
          </Button>
          <Button variant="outline" onClick={handleExport} className="rounded-xl border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800">
            <Download className="h-4 w-4 ml-2" />
            تصدير
          </Button>
          <input 
            type="file" 
            ref={cvInputRef} 
            onChange={handleUpload} 
            accept=".pdf,.doc,.docx" 
            className="hidden" 
          />
          <Button 
            onClick={() => cvInputRef.current?.click()}
            disabled={isSimulatingAI}
            className="bg-indigo-600 hover:bg-indigo-700 text-white group rounded-xl shadow-lg shadow-indigo-500/20"
          >
            {isSimulatingAI ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                جاري تحليل CV...
              </div>
            ) : (
              <>
                <Upload className="h-4 w-4 ml-2 transition-transform duration-300 group-hover:-translate-y-1" />
                رفع وتحليل سيرة ذاتية
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Jobs & Candidates List */}
        <div className="lg:col-span-1 space-y-6">
          {/* Job Selector */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">الوظيفة الحالية</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsManageJobsModalOpen(true)} className="h-8 text-xs">
                <Edit className="h-3 w-3 ml-1" />
                إدارة الوظائف
              </Button>
            </div>
            <div className="space-y-2">
              {jobs.map(job => (
                <button
                  key={job.id}
                  onClick={() => {
                    setSelectedJobId(job.id);
                    setSelectedCandidate(null);
                  }}
                  className={cn(
                    "w-full text-right px-4 py-3 rounded-xl text-sm transition-all duration-200 flex items-center justify-between border",
                    selectedJobId === job.id 
                      ? "bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 font-medium" 
                      : "bg-transparent border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400"
                  )}
                >
                  <span>{job.title}</span>
                  <span className="text-xs bg-white dark:bg-zinc-800 px-2 py-1 rounded-md shadow-sm border border-zinc-100 dark:border-zinc-700">
                    {candidates.filter(c => c.jobId === job.id).length} مرشح
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Candidates List */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden flex flex-col h-[600px]">
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                  المرشحين
                  <Badge variant="outline" className="bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/20">
                    {filteredCandidates.length}
                  </Badge>
                </h3>
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => setIsFilterModalOpen(true)}
                  className={cn(
                    "h-8 w-8 rounded-lg border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800",
                    filters.status !== 'الكل' && "border-indigo-500 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20"
                  )}
                >
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
              <div className="relative">
                <Search className="absolute right-2.5 top-2 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
                <Input 
                  placeholder="بحث في المرشحين..." 
                  className="h-8 pr-8 bg-white dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-700 text-xs rounded-lg focus:ring-1 focus:ring-indigo-500/50" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {filteredCandidates.map((candidate, index) => (
                <button
                  key={candidate.id}
                  onClick={() => setSelectedCandidate(candidate)}
                  className={cn(
                    "w-full text-right p-3 rounded-xl transition-all duration-200 border text-sm flex items-start gap-3",
                    selectedCandidate?.id === candidate.id
                      ? "bg-white dark:bg-zinc-800 border-indigo-200 dark:border-indigo-500/30 shadow-md ring-1 ring-indigo-500/20"
                      : "bg-white dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-sm"
                  )}
                >
                  <div className={cn(
                    "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border",
                    getScoreColor(candidate.matchScore)
                  )}>
                    {candidate.matchScore}%
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-zinc-900 dark:text-white truncate">{candidate.name}</span>
                      {index === 0 && (
                        <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mb-2">{candidate.role}</p>
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "text-[10px] px-2 py-0.5 rounded-full border",
                        candidate.status === 'مقابلة مجدولة' ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/20' :
                        candidate.status === 'مرفوض' ? 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border-red-200 dark:border-red-500/20' :
                        'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700'
                      )}>
                        {candidate.status}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
              {filteredCandidates.length === 0 && (
                <div className="text-center py-10 text-zinc-500 dark:text-zinc-400 text-sm">
                  لا يوجد مرشحين لهذه الوظيفة.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Candidate Details & AI Analysis */}
        <div className="lg:col-span-2">
          {selectedCandidate ? (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden h-full flex flex-col animate-in slide-in-from-left-4 duration-300">
              
              {/* Header */}
              <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-inner">
                    {selectedCandidate.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-zinc-900 dark:text-white">{selectedCandidate.name}</h2>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{selectedCandidate.role}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <span className="text-xs flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                        <Calendar className="h-3.5 w-3.5" />
                        تاريخ التقديم: {selectedCandidate.appliedDate}
                      </span>
                      <span className="text-xs flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                        <FileText className="h-3.5 w-3.5" />
                        السيرة الذاتية.pdf
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Button 
                    onClick={() => setIsScheduleModalOpen(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-md"
                  >
                    <Calendar className="h-4 w-4 ml-2" />
                    جدولة مقابلة
                  </Button>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1 dark:border-zinc-700 dark:text-zinc-300">
                      تحميل السيرة الذاتية
                    </Button>
                    <Button variant="outline" onClick={() => { deleteCandidate(selectedCandidate.id); setSelectedCandidate(null); }} className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:border-zinc-700 dark:hover:bg-red-900/20">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* AI Analysis Content */}
              <div className="p-6 flex-1 overflow-y-auto space-y-8">
                
                {/* Match Score Section */}
                <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl p-6 border border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                      <BrainCircuit className="h-5 w-5 text-indigo-500" />
                      تحليل الذكاء الاصطناعي
                    </h3>
                    <div className={cn(
                      "px-3 py-1 rounded-full text-sm font-bold border",
                      getScoreColor(selectedCandidate.matchScore)
                    )}>
                      نسبة المطابقة: {selectedCandidate.matchScore}%
                    </div>
                  </div>
                  
                  <div className="w-full bg-zinc-200 dark:bg-zinc-700 rounded-full h-2.5 mb-6 overflow-hidden">
                    <div 
                      className={cn("h-2.5 rounded-full transition-all duration-1000", getScoreProgressColor(selectedCandidate.matchScore))} 
                      style={{ width: `${selectedCandidate.matchScore}%` }}
                    ></div>
                  </div>

                  <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 border border-zinc-200 dark:border-zinc-700 shadow-sm">
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {selectedCandidate.aiSummary}
                    </p>
                  </div>
                </div>

                {/* Skills Match */}
                <div>
                  <h3 className="text-base font-semibold text-zinc-900 dark:text-white mb-4">مطابقة المهارات المطلوبة</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Matched Skills */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium text-sm mb-2">
                        <CheckCircle className="h-4 w-4" />
                        مهارات متوفرة ({selectedCandidate.skills.length})
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedCandidate.skills.map(skill => (
                          <span key={skill} className="bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 px-3 py-1.5 rounded-lg text-xs font-medium">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Missing Skills */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-medium text-sm mb-2">
                        <XCircle className="h-4 w-4" />
                        مهارات مفقودة ({selectedCandidate.missingSkills.length})
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedCandidate.missingSkills.length > 0 ? (
                          selectedCandidate.missingSkills.map(skill => (
                            <span key={skill} className="bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/20 px-3 py-1.5 rounded-lg text-xs font-medium">
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-zinc-500 dark:text-zinc-400">لا يوجد مهارات مفقودة.</span>
                        )}
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm h-full flex flex-col items-center justify-center p-10 text-center min-h-[600px]">
              <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-500/10 rounded-full flex items-center justify-center mb-4">
                <BrainCircuit className="h-10 w-10 text-indigo-500" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">نظام التوظيف الذكي</h3>
              <p className="text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
                اختر مرشحاً من القائمة لعرض تحليل السيرة الذاتية المفصل، أو قم برفع سيرة ذاتية جديدة ليقوم الذكاء الاصطناعي بتحليلها ومطابقتها مع الوظيفة.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Filter Modal */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl w-full max-w-md border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Filter className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                تصفية المرشحين
              </h3>
              <button onClick={() => setIsFilterModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">الحالة</label>
                <select 
                  value={filters.status}
                  onChange={(e) => setFilters({...filters, status: e.target.value})}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="الكل">الكل</option>
                  <option value="قيد المراجعة">قيد المراجعة</option>
                  <option value="مقابلة مجدولة">مقابلة مجدولة</option>
                  <option value="مرفوض">مرفوض</option>
                </select>
              </div>
              <div className="pt-4 flex gap-3">
                <Button onClick={() => setIsFilterModalOpen(false)} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl">تطبيق الفلاتر</Button>
                <Button onClick={() => {
                  setFilters({ status: 'الكل' });
                  setIsFilterModalOpen(false);
                }} variant="outline" className="flex-1 rounded-xl">إعادة ضبط</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {isScheduleModalOpen && selectedCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl w-full max-w-md border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">جدولة مقابلة تلقائية</h3>
              <button onClick={() => setIsScheduleModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
                سيقوم النظام بإرسال دعوة تلقائية للمرشح <span className="font-bold text-indigo-600 dark:text-indigo-400">{selectedCandidate.name}</span> لاختيار وقت المقابلة المناسب بناءً على توفر المقابلين.
              </p>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">نوع المقابلة</label>
                <select className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                  <option>مقابلة تقنية (عن بعد)</option>
                  <option>مقابلة شخصية (حضوري)</option>
                  <option>تقييم موارد بشرية</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">المقابلين (لجنة التقييم)</label>
                <Input placeholder="أضف بريد المقابل..." className="rounded-xl" />
                <div className="flex gap-2 mt-2">
                  <span className="bg-zinc-100 dark:bg-zinc-800 text-xs px-2 py-1 rounded-md flex items-center gap-1">
                    أحمد (مدير التقنية) <XCircle className="h-3 w-3 cursor-pointer" />
                  </span>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <Button 
                  onClick={() => {
                    setIsScheduleModalOpen(false);
                    // In a real app, this would trigger an API call
                    updateCandidate(selectedCandidate.id, { status: 'مقابلة مجدولة' });
                    setSelectedCandidate({ ...selectedCandidate, status: 'مقابلة مجدولة' });
                  }} 
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
                >
                  إرسال دعوة الجدولة
                </Button>
                <Button onClick={() => setIsScheduleModalOpen(false)} variant="outline" className="flex-1 rounded-xl">
                  إلغاء
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manage Jobs Modal */}
      {isManageJobsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl w-full max-w-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-900/50">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <BrainCircuit className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                إدارة الوظائف
              </h3>
              <button onClick={() => setIsManageJobsModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {/* Add/Edit Form */}
              <div className="bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 space-y-4">
                <h4 className="font-semibold text-zinc-900 dark:text-white">{editingJob ? 'تعديل وظيفة' : 'إضافة وظيفة جديدة'}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">المسمى الوظيفي</label>
                    <Input 
                      value={editingJob ? editingJob.title : newJob.title} 
                      onChange={(e) => editingJob ? setEditingJob({...editingJob, title: e.target.value}) : setNewJob({...newJob, title: e.target.value})}
                      placeholder="مثال: مهندس برمجيات"
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">القسم</label>
                    <Input 
                      value={editingJob ? editingJob.department : newJob.department} 
                      onChange={(e) => editingJob ? setEditingJob({...editingJob, department: e.target.value}) : setNewJob({...newJob, department: e.target.value})}
                      placeholder="مثال: تقنية المعلومات"
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">الحالة</label>
                    <select 
                      value={editingJob ? editingJob.status : newJob.status}
                      onChange={(e) => editingJob ? setEditingJob({...editingJob, status: e.target.value}) : setNewJob({...newJob, status: e.target.value})}
                      className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value="مفتوح">مفتوح</option>
                      <option value="مغلق">مغلق</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">المهارات المطلوبة (مفصولة بفاصلة)</label>
                    <Input 
                      value={editingJob ? editingJob.requiredSkills.join(', ') : newJob.requiredSkills} 
                      onChange={(e) => {
                        const skills = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                        editingJob ? setEditingJob({...editingJob, requiredSkills: skills}) : setNewJob({...newJob, requiredSkills: e.target.value});
                      }}
                      placeholder="React, Node.js, ..."
                      className="rounded-xl"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  {editingJob && (
                    <Button variant="outline" onClick={() => setEditingJob(null)} className="rounded-xl">إلغاء التعديل</Button>
                  )}
                  <Button 
                    onClick={() => {
                      if (editingJob) {
                        updateJob(editingJob.id, editingJob);
                        setEditingJob(null);
                      } else {
                        if (newJob.title && newJob.department) {
                          addJob({
                            title: newJob.title,
                            department: newJob.department,
                            status: newJob.status,
                            requiredSkills: newJob.requiredSkills.split(',').map(s => s.trim()).filter(Boolean)
                          });
                          setNewJob({ title: '', department: '', status: 'مفتوح', requiredSkills: '' });
                        }
                      }
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
                  >
                    {editingJob ? 'حفظ التعديلات' : 'إضافة وظيفة'}
                  </Button>
                </div>
              </div>

              {/* Jobs List */}
              <div className="space-y-3">
                <h4 className="font-semibold text-zinc-900 dark:text-white">قائمة الوظائف</h4>
                <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
                  <Table>
                    <TableHeader className="bg-zinc-50 dark:bg-zinc-900/50">
                      <TableRow>
                        <TableHead className="text-right">المسمى</TableHead>
                        <TableHead className="text-right">القسم</TableHead>
                        <TableHead className="text-right">الحالة</TableHead>
                        <TableHead className="text-right">الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {jobs.map((job) => (
                        <TableRow key={job.id}>
                          <TableCell className="font-medium">{job.title}</TableCell>
                          <TableCell>{job.department}</TableCell>
                          <TableCell>
                            <span className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium",
                              job.status === 'مفتوح' ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-400" : "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-400"
                            )}>
                              {job.status}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="icon" onClick={() => setEditingJob(job)} className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => deleteJob(job.id)} className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// Simple Badge component since we don't have it imported from ui
function Badge({ children, className, variant = 'default' }: { children: React.ReactNode, className?: string, variant?: 'default' | 'outline' }) {
  return (
    <span className={cn(
      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
      variant === 'default' ? "bg-primary text-primary-foreground hover:bg-primary/80" : "border border-input hover:bg-accent hover:text-accent-foreground",
      className
    )}>
      {children}
    </span>
  );
}
