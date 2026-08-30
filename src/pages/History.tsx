import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '@/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, FileDown, Eye } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export function History() {
  const { attendanceRecords } = useAppContext();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'daily' | 'weekly' | 'monthly' | 'custom'>('all');

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 uppercase">Attendance History</h2>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <Button variant={filter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('all')}>All</Button>
        <Button variant={filter === 'daily' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('daily')}>Daily</Button>
        <Button variant={filter === 'weekly' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('weekly')}>Weekly</Button>
        <Button variant={filter === 'monthly' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('monthly')}>Monthly</Button>
        <Button variant={filter === 'custom' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('custom')}>Custom Range</Button>
      </div>

      <div className="grid gap-4">
        {attendanceRecords.length === 0 ? (
          <Card>
            <div className="p-8 text-center text-slate-500">
              <p className="font-bold uppercase text-xs">No attendance records found</p>
              <p className="text-[10px] mt-1 mb-4">No attendance has been recorded for the selected period.</p>
              <Button onClick={() => navigate('/attendance')}>MARK ATTENDANCE</Button>
            </div>
          </Card>
        ) : (
          attendanceRecords.map(record => (
            <Card key={record.id} className="overflow-hidden flex flex-col md:flex-row p-0">
                <div className="p-4 md:p-6 bg-gray-50 border-b md:border-b-0 md:border-r border-gray-200 flex flex-col justify-center items-center md:items-start md:w-48 shrink-0">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    {format(parseISO(record.date), 'EEEE')}
                  </div>
                  <div className="text-xl font-bold text-slate-800">
                    {format(parseISO(record.date), 'dd/MM/yyyy')}
                  </div>
                </div>
                
                <div className="p-4 md:p-6 flex-1 grid gap-4 md:grid-cols-2 lg:grid-cols-4 items-center">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Faculty</p>
                    <p className="font-bold text-slate-800 text-sm uppercase">{record.faculty}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Subject</p>
                    <p className="font-bold text-slate-800 text-sm uppercase">{record.subject}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Attendance</p>
                    <p className="font-bold text-slate-800 text-sm">
                      <span className="text-green-600">{record.presentIds.length}</span>
                      <span className="text-slate-300 mx-1">/</span>
                      <span className="text-slate-800">{record.total}</span>
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center gap-2 lg:justify-end">
                    <Button variant="outline" size="sm" onClick={() => navigate(`/history/${record.id}`)}>
                      VIEW DETAILS
                    </Button>
                  </div>
                </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
