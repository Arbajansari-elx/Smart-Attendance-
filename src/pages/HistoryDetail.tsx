import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '@/store';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileDown } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { generateOfficialPDF } from '@/lib/pdf';

export function HistoryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { attendanceRecords, students, showToast } = useAppContext();

  const record = attendanceRecords.find(r => r.id === id);

  if (!record) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-bold text-slate-900">Record not found</h2>
        <Button className="mt-4" onClick={() => navigate('/history')}>Back to History</Button>
      </div>
    );
  }

  const generatePDF = () => {
    const sessionData = {
      date: format(parseISO(record.date), 'dd/MM/yyyy'),
      day: format(parseISO(record.date), 'EEEE'),
      time: format(record.timestamp, 'hh:mm a'),
      faculty: record.faculty,
      subject: record.subject,
      year: `${record.year} Year`,
      semester: `${record.semester} Semester`,
      branch: 'Electronics Engineering'
    };

    generateOfficialPDF(
      students, 
      record.presentIds, 
      record.absentIds, 
      sessionData
    );
    showToast('PDF generated successfully', 'success');
  };

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/history')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Attendance Details</h2>
            <p className="text-slate-500">Official report view</p>
          </div>
        </div>
        <Button className="hidden md:flex" onClick={generatePDF}>
          <FileDown className="w-5 h-5 mr-2" />
          EXPORT PDF
        </Button>
      </div>

      <Card>
        <CardHeader className="border-b border-slate-100 bg-slate-50/50">
          <CardTitle>Session Information</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <div>
              <p className="text-sm font-medium text-slate-500">Date</p>
              <p className="text-base font-semibold text-slate-900">{format(parseISO(record.date), 'dd/MM/yyyy')}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Day</p>
              <p className="text-base font-semibold text-slate-900">{format(parseISO(record.date), 'EEEE')}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Time</p>
              <p className="text-base font-semibold text-slate-900">{format(record.timestamp, 'hh:mm a')}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Faculty</p>
              <p className="text-base font-semibold text-slate-900">{record.faculty}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Subject</p>
              <p className="text-base font-semibold text-slate-900">{record.subject}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Year / Semester</p>
              <p className="text-base font-semibold text-slate-900">{record.year} / {record.semester}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-6">
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <p className="text-sm font-medium text-blue-800 mb-1">Total</p>
              <p className="text-2xl font-bold text-blue-900">{record.total}</p>
            </div>
            <div className="bg-emerald-50 p-4 rounded-lg text-center">
              <p className="text-sm font-medium text-emerald-800 mb-1">Present</p>
              <p className="text-2xl font-bold text-emerald-900">{record.presentIds.length}</p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg text-center">
              <p className="text-sm font-medium text-red-800 mb-1">Absent</p>
              <p className="text-2xl font-bold text-red-900">{record.absentIds.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-slate-100">
          <CardTitle>Present Students</CardTitle>
        </CardHeader>
        <div className="divide-y divide-slate-100">
          {students.filter(student => record.presentIds.includes(student.id)).map((student) => {
            return (
              <div key={student.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-slate-400 w-6">{student.rollNo}</span>
                  <span className="text-base font-medium text-slate-900">{student.name}</span>
                </div>
                <div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                    Present
                  </span>
                </div>
              </div>
            );
          })}
          {record.presentIds.length === 0 && (
            <div className="p-8 text-center text-slate-500">
              No students were marked present in this session.
            </div>
          )}
        </div>
      </Card>

      {/* Fixed bottom action bar on mobile */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-md md:hidden flex gap-3">
        <Button className="flex-1" size="lg" onClick={generatePDF}>
          <FileDown className="w-5 h-5 mr-2" />
          EXPORT PDF
        </Button>
      </div>
    </div>
  );
}
