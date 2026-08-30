import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAppContext } from '@/store';
import { generateReportPDF } from '@/lib/pdf';
import { format, subDays, subMonths, isWithinInterval, startOfDay, endOfDay, parseISO } from 'date-fns';

export function Reports() {
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly' | 'custom'>('daily');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const { students, attendanceRecords, showToast } = useAppContext();

  const handleGenerate = () => {
    let start: Date, end: Date;
    let dateRangeStr = '';
    const now = new Date();

    if (reportType === 'daily') {
      start = startOfDay(now);
      end = endOfDay(now);
      dateRangeStr = format(now, 'dd/MM/yyyy');
    } else if (reportType === 'weekly') {
      start = startOfDay(subDays(now, 7));
      end = endOfDay(now);
      dateRangeStr = `${format(start, 'dd/MM/yyyy')} - ${format(end, 'dd/MM/yyyy')}`;
    } else if (reportType === 'monthly') {
      start = startOfDay(subMonths(now, 1));
      end = endOfDay(now);
      dateRangeStr = `${format(start, 'dd/MM/yyyy')} - ${format(end, 'dd/MM/yyyy')}`;
    } else {
      if (!fromDate || !toDate) {
        showToast('Please select both from and to dates', 'error');
        return;
      }
      start = startOfDay(parseISO(fromDate));
      end = endOfDay(parseISO(toDate));
      dateRangeStr = `${format(start, 'dd/MM/yyyy')} - ${format(end, 'dd/MM/yyyy')}`;
    }

    const filteredRecords = attendanceRecords.filter(record => {
      // Assuming timestamp is in milliseconds and corresponds to the date.
      // Or we can parse the ISO date from record.date (which is 'YYYY-MM-DD').
      const recordDate = parseISO(record.date);
      return isWithinInterval(recordDate, { start, end });
    });

    if (filteredRecords.length === 0) {
      showToast('No attendance records found for the selected period', 'error');
      return;
    }

    generateReportPDF(students, filteredRecords, dateRangeStr);
    showToast('PDF report generated successfully', 'success');
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 uppercase">Attendance Reports</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Report Parameters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Report Type</Label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(['daily', 'weekly', 'monthly', 'custom'] as const).map((type) => (
                  <label 
                    key={type}
                    className={`flex cursor-pointer items-center justify-center rounded border p-3 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                      reportType === type 
                        ? 'border-slate-900 bg-slate-900 text-white' 
                        : 'border-gray-200 bg-white text-slate-500 hover:bg-gray-50'
                    }`}
                  >
                    <input 
                      type="radio" 
                      name="reportType" 
                      value={type} 
                      checked={reportType === type}
                      onChange={(e) => setReportType(e.target.value as any)}
                      className="sr-only"
                    />
                    {type.replace('-', ' ')}
                  </label>
                ))}
              </div>
            </div>

            {reportType === 'custom' && (
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                <div className="space-y-2">
                  <Label htmlFor="fromDate">From Date</Label>
                  <Input 
                    id="fromDate" 
                    type="date" 
                    value={fromDate}
                    onChange={e => setFromDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="toDate">To Date</Label>
                  <Input 
                    id="toDate" 
                    type="date" 
                    value={toDate}
                    onChange={e => setToDate(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="pt-6 mt-4 border-t border-gray-200">
              <Button size="lg" className="w-full bg-blue-700 hover:bg-blue-800 text-white" onClick={handleGenerate}>
                GENERATE PDF REPORT
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
