import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '@/store';
import { format, parseISO } from 'date-fns';
import { Users, X, Edit, UserPlus, Printer, Save } from 'lucide-react';
import { generateOfficialPDF } from '@/lib/pdf';

export function Attendance() {
  const { students, saveAttendance, addStudent, showToast } = useAppContext();
  const navigate = useNavigate();

  const [date, setDate] = useState('');
  const [faculty, setFaculty] = useState('');
  const [subject, setSubject] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  
  const [attendance, setAttendance] = useState<Record<string, 'present' | 'absent'>>({});

  // Set initial date on mount
  useEffect(() => {
    const now = new Date();
    setDate(format(now, 'yyyy-MM-dd'));
  }, []);

  // Initialize new students to absent without overwriting existing state
  useEffect(() => {
    setAttendance(prev => {
      const next = { ...prev };
      let changed = false;
      students.forEach(s => {
        if (!next[s.id]) {
          next[s.id] = 'absent';
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [students]);

  const markAllPresent = () => {
    const allPresent: Record<string, 'present' | 'absent'> = {};
    students.forEach(s => {
      allPresent[s.id] = 'present';
    });
    setAttendance(allPresent);
    showToast('All students marked as present', 'info');
  };

  const clearAll = () => {
    const allAbsent: Record<string, 'present' | 'absent'> = {};
    students.forEach(s => {
      allAbsent[s.id] = 'absent';
    });
    setAttendance(allAbsent);
    showToast('Cleared all attendance', 'info');
  };

  const toggleAttendance = (id: string) => {
    setAttendance(prev => ({ 
      ...prev, 
      [id]: prev[id] === 'present' ? 'absent' : 'present' 
    }));
  };

  const handleAddStudent = () => {
    if (!newStudentName.trim()) {
      showToast('Please enter a student name', 'error');
      return;
    }
    
    // Auto-generate roll number
    const lastRoll = students.length > 0 ? 
      Math.max(...students.map(s => {
        const num = parseInt(s.rollNo, 10);
        return isNaN(num) ? 0 : num;
      })) : 0;
      
    addStudent({
      name: newStudentName.trim(),
      rollNo: String(lastRoll + 1).padStart(2, '0'),
      batch: '2026',
      contact: ''
    });
    
    setNewStudentName('');
    showToast('Student added successfully', 'success');
  };

  const saveRecord = () => {
    if (!faculty.trim() || !subject.trim()) {
      showToast('Faculty and Subject are required', 'error');
      return null;
    }

    const presentIds = Object.entries(attendance).filter(([_, status]) => status === 'present').map(([id]) => id);
    const absentIds = Object.entries(attendance).filter(([_, status]) => status === 'absent').map(([id]) => id);

    // Ensure we parse the selected date correctly to get the day
    const selectedDate = date ? parseISO(date) : new Date();

    const record = {
      date: format(selectedDate, 'yyyy-MM-dd'),
      faculty,
      subject,
      year: '2nd',
      semester: '3rd',
      presentIds,
      absentIds,
      total: students.length
    };

    saveAttendance(record);
    return { presentIds, absentIds, selectedDate };
  };

  const handleSaveOnly = () => {
    const saved = saveRecord();
    if (saved) {
      showToast('Attendance saved to database!', 'success');
      setTimeout(() => navigate('/history'), 1000);
    }
  };

  const handleGeneratePDF = () => {
    const saved = saveRecord();
    if (saved) {
      const { presentIds, absentIds, selectedDate } = saved;
      
      const sessionData = {
        date: format(selectedDate, 'dd/MM/yyyy'),
        day: format(selectedDate, 'EEEE'),
        time: format(new Date(), 'hh:mm a'),
        faculty,
        subject,
        year: '2nd Year',
        semester: '3rd Semester (2nd Year)',
        branch: 'Electronics Engineering'
      };

      generateOfficialPDF(students, presentIds, absentIds, sessionData);
      showToast('Attendance saved and PDF generated!', 'success');
      
      setTimeout(() => {
        navigate('/history');
      }, 1500);
    }
  };

  const presentCount = Object.values(attendance).filter(s => s === 'present').length;
  const absentCount = students.length - presentCount;
  const percent = students.length > 0 ? ((presentCount / students.length) * 100).toFixed(2) : '0.00';

  return (
    <div className="min-h-screen bg-slate-50 pb-44">
      {/* Header */}
      <header className="bg-white px-4 py-3 border-b flex items-center justify-between sticky top-0 z-10 shadow-sm">
         <div className="flex items-center gap-4">
           <button onClick={() => navigate('/')} className="hover:bg-gray-100 p-1.5 rounded-full transition-colors">
             <X className="w-5 h-5 text-slate-700" />
           </button>
           <div>
             <h1 className="font-bold text-slate-800 text-lg flex items-center gap-2">
               <span className="text-blue-600">
                 <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <path d="M9 3v18"></path>
                    <path d="M15 3v18"></path>
                    <path d="M3 9h18"></path>
                    <path d="M3 15h18"></path>
                 </svg>
               </span>
               Attendance
             </h1>
             <p className="text-[10px] text-slate-500 font-semibold tracking-wide">MMIT • Electronics 3rd Sem</p>
           </div>
         </div>
         <div className="flex items-center gap-2">
           <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded text-slate-600 hover:bg-gray-50 transition-colors">
             <Edit className="w-4 h-4" />
           </button>
           <div className="h-8 px-3 flex items-center justify-center bg-blue-50 text-blue-700 border border-blue-100 rounded text-sm font-bold gap-1.5">
             <Users className="w-4 h-4" />
             {students.length}
           </div>
         </div>
      </header>
      
      <main className="p-4 max-w-2xl mx-auto space-y-4">
        {/* Form Details Card */}
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
               <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Date</label>
               <input 
                 type="date" 
                 value={date} 
                 onChange={e => setDate(e.target.value)} 
                 className="w-full bg-slate-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-shadow" 
               />
            </div>
            <div>
               <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Subject</label>
               <input 
                 type="text" 
                 placeholder="e.g. EDC" 
                 value={subject} 
                 onChange={e => setSubject(e.target.value)} 
                 className="w-full bg-slate-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm font-bold text-slate-700 placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-shadow" 
               />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Faculty Name</label>
            <input 
              type="text" 
              placeholder="e.g. Utkarsh Singh" 
              value={faculty} 
              onChange={e => setFaculty(e.target.value)} 
              className="w-full bg-slate-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm font-bold text-slate-700 placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-shadow" 
            />
          </div>
        </div>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-3">
          <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex flex-col items-center justify-center">
             <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Total</span>
             <span className="text-xl font-black text-slate-700">{students.length}</span>
          </div>
          <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-100 shadow-[0_2px_8px_rgba(16,185,129,0.05)] flex flex-col items-center justify-center">
             <span className="text-[8px] font-bold text-emerald-600 uppercase tracking-widest mb-0.5">Present</span>
             <span className="text-xl font-black text-emerald-600">{presentCount}</span>
          </div>
          <div className="bg-rose-50/70 p-3 rounded-xl border border-rose-100 shadow-[0_2px_8px_rgba(244,63,94,0.05)] flex flex-col items-center justify-center">
             <span className="text-[8px] font-bold text-rose-500 uppercase tracking-widest mb-0.5">Absent</span>
             <span className="text-xl font-black text-rose-500">{absentCount}</span>
          </div>
          <div className="bg-blue-50/70 p-3 rounded-xl border border-blue-100 shadow-[0_2px_8px_rgba(59,130,246,0.05)] flex flex-col items-center justify-center">
             <span className="text-[8px] font-bold text-blue-600 uppercase tracking-widest mb-0.5">Percent</span>
             <span className="text-sm font-black text-blue-600 mt-1.5">{percent}%</span>
          </div>
        </div>
    
        {/* Quick Add Student */}
        <div className="flex gap-2">
           <input 
              type="text" 
              value={newStudentName}
              onChange={(e) => setNewStudentName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddStudent()}
              placeholder="Add missing student permanently..."
              className="flex-1 bg-white border border-gray-200 shadow-[0_2px_8px_rgba(0,0,0,0.02)] rounded-xl px-4 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-shadow"
           />
           <button 
             onClick={handleAddStudent} 
             className="w-[52px] h-[52px] bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-md hover:bg-blue-700 transition-colors"
           >
             <UserPlus className="w-5 h-5" />
           </button>
        </div>
        
        {/* Student List */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] overflow-hidden">
           <div className="divide-y divide-gray-50">
              {students.map((student, index) => {
                const isPresent = attendance[student.id] === 'present';
                return (
                 <div 
                   key={student.id} 
                   onClick={() => toggleAttendance(student.id)}
                   className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors cursor-pointer"
                 >
                   <div className="flex items-center gap-4">
                     <span className="text-slate-400 font-mono text-xs w-6">{String(index + 1).padStart(2, '0')} .</span>
                     <span className="font-bold text-slate-700 text-[15px]">{student.name}</span>
                   </div>
                   
                   {/* Custom iOS-like Switch */}
                   <button 
                     type="button"
                     className={`relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none ${isPresent ? 'bg-blue-500' : 'bg-slate-200'}`}
                   >
                     <span className={`absolute left-1 top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${isPresent ? 'translate-x-6' : 'translate-x-0'}`} />
                   </button>
                 </div>
                );
              })}
              {students.length === 0 && (
                 <div className="p-10 text-center text-slate-500 text-sm font-medium">
                   No students found. Add one above.
                 </div>
              )}
           </div>
        </div>
      </main>
      
      {/* Bottom Fixed Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-[0_-10px_30px_rgba(0,0,0,0.04)] z-20">
        <div className="max-w-2xl mx-auto space-y-3">
           <div className="flex gap-3">
              <button 
                onClick={markAllPresent} 
                className="flex-1 bg-emerald-50/50 text-emerald-600 font-bold py-3.5 rounded-xl text-sm hover:bg-emerald-100 transition-colors border border-emerald-100/50 active:scale-[0.98]"
              >
                Mark All Present
              </button>
              <button 
                onClick={clearAll} 
                className="flex-1 bg-rose-50/50 text-rose-500 font-bold py-3.5 rounded-xl text-sm hover:bg-rose-100 transition-colors border border-rose-100/50 active:scale-[0.98]"
              >
                Clear All
              </button>
           </div>
           <div className="flex gap-3">
             <button 
               onClick={handleSaveOnly}
               disabled={students.length === 0}
               className="w-1/2 bg-blue-50 text-blue-700 font-bold py-4 rounded-xl text-sm shadow-sm hover:bg-blue-100 transition-colors flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-50 border border-blue-100"
             >
               <Save className="w-5 h-5" />
               Save Record
             </button>
             <button 
               onClick={handleGeneratePDF} 
               disabled={students.length === 0}
               className="w-1/2 bg-[#1e293b] text-white font-bold py-4 rounded-xl text-sm shadow-md hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-50 disabled:active:scale-100"
             >
               <Printer className="w-5 h-5" />
               Generate PDF
             </button>
           </div>
        </div>
      </div>
    </div>
  );
}

