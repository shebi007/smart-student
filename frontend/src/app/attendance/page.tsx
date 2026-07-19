'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api, { Student } from '@/lib/api';

export default function AttendancePage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState<Record<number, string>>({});
  const [summary, setSummary] = useState<Record<number, { percentage: number; warning: boolean }>>({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get<Student[]>('/students').then(async (res) => {
      setStudents(res.data);
      const summaries: Record<number, { percentage: number; warning: boolean }> = {};
      for (const s of res.data) {
        const { data } = await api.get(`/attendance/student/${s.id}/summary`);
        summaries[s.id] = data;
      }
      setSummary(summaries);
    });
  }, []);

  const handleSave = async () => {
    try {
      await api.post('/attendance/batch', {
        date,
        records: students.map((s) => ({
          studentId: s.id,
          status: records[s.id] || 'present',
        })),
      });
      setMessage('Attendance saved successfully');
      const summaries: Record<number, { percentage: number; warning: boolean }> = {};
      for (const s of students) {
        const { data } = await api.get(`/attendance/student/${s.id}/summary`);
        summaries[s.id] = data;
      }
      setSummary(summaries);
    } catch {
      setMessage('Failed to save attendance');
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Attendance Management</h1>
        <p className="text-slate-500 mt-1">Record daily attendance and view summaries</p>
      </div>

      {message && (
        <div className="bg-blue-50 text-blue-700 px-4 py-3 rounded-lg mb-4 text-sm">{message}</div>
      )}

      <div className="card mb-6">
        <div className="flex items-center gap-4 mb-4">
          <label className="text-sm font-medium">Date:</label>
          <input type="date" className="input-field max-w-xs" value={date} onChange={(e) => setDate(e.target.value)} />
          <button className="btn-primary" onClick={handleSave}>Save Attendance</button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b">
                <th className="pb-3">Roll No</th>
                <th className="pb-3">Name</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Attendance %</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-b border-slate-100">
                  <td className="py-3 font-mono text-xs">{s.rollNumber}</td>
                  <td className="py-3">{s.name}</td>
                  <td className="py-3">
                    <select
                      className="input-field max-w-[140px]"
                      value={records[s.id] || 'present'}
                      onChange={(e) => setRecords({ ...records, [s.id]: e.target.value })}
                    >
                      <option value="present">Present</option>
                      <option value="absent">Absent</option>
                      <option value="late">Late</option>
                    </select>
                  </td>
                  <td className="py-3">
                    <span className={summary[s.id]?.warning ? 'text-red-600 font-medium' : ''}>
                      {summary[s.id]?.percentage ?? '-'}%
                      {summary[s.id]?.warning && ' ⚠️'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
