import React, { useEffect } from 'react';
import { useAppContext } from '@/store';
import { Card, CardContent } from '@/components/ui/card';
import { Users, UserCheck, UserX, Activity, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Dashboard() {
  const { user, students, attendanceRecords, activityLogs, showToast } = useAppContext();

  // Calculate stats based on today's attendance if exists, otherwise general stats
  const today = new Date().toISOString().split('T')[0];
  const todaysRecord = attendanceRecords.find(r => r.date === today);
  
  const totalStudents = students.length;
  const present = todaysRecord ? todaysRecord.presentIds.length : 0;
  const absent = todaysRecord ? todaysRecord.absentIds.length : 0;

  // Mock push notification for grade updates
  const simulatePushNotification = () => {
    showToast('New Grade Update: Semester 2 results published', 'info');
  };

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 border border-gray-200 rounded shadow-sm">
          <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Total Students</div>
          <div className="text-3xl font-bold text-slate-900">{totalStudents < 10 ? `0${totalStudents}` : totalStudents}</div>
        </div>

        <div className="bg-white p-4 border border-gray-200 rounded shadow-sm border-l-4 border-l-green-600">
          <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Present Today</div>
          <div className="text-3xl font-bold text-green-600">{present < 10 ? `0${present}` : present}</div>
        </div>

        <div className="bg-white p-4 border border-gray-200 rounded shadow-sm border-l-4 border-l-red-600">
          <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Absent Today</div>
          <div className="text-3xl font-bold text-red-600">{absent < 10 ? `0${absent}` : absent}</div>
        </div>
      </div>

      <div className="bg-white p-5 border border-gray-200 rounded shadow-sm flex-1 flex flex-col min-h-[300px]">
        <h3 className="text-xs font-bold text-slate-800 uppercase mb-4 border-b pb-2 flex justify-between">
          <span>System Activity</span>
        </h3>
        
        <div className="space-y-4 overflow-y-auto pr-2">
            {activityLogs.length > 0 ? (
              activityLogs.slice(0, 10).map((log) => (
                <div key={log.id} className={`border-l-2 pl-4 py-1 ${
                  log.type === 'success' ? 'border-green-500' : 
                  log.type === 'error' ? 'border-red-500' : 'border-blue-500'
                }`}>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">
                    {new Date(log.timestamp).toLocaleDateString()} • {new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </div>
                  <div className="text-sm font-bold text-slate-800">
                    {log.type === 'success' ? '✓ ' : log.type === 'error' ? '! ' : ''}{log.action}
                  </div>
                  <div className="text-xs text-slate-500">{log.details}</div>
                </div>
              ))
            ) : (
              <div className="p-4 text-slate-500 text-sm">
                No recent activity.
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
