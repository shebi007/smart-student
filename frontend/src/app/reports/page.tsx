'use client';

import DashboardLayout from '@/components/DashboardLayout';
import api from '@/lib/api';
import { Download } from 'lucide-react';

export default function ReportsPage() {
  const downloadCsv = async (endpoint: string, filename: string) => {
    const response = await api.get(endpoint, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const reports = [
    {
      title: 'Attendance Report (CSV)',
      description: 'Export all attendance records with student details',
      action: () => downloadCsv('/reports/attendance/csv', 'attendance-report.csv'),
    },
    {
      title: 'Predictions Report (CSV)',
      description: 'Export prediction history with risk levels and confidence scores',
      action: () => downloadCsv('/reports/predictions/csv', 'predictions-report.csv'),
    },
  ];

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Reports & Export</h1>
        <p className="text-slate-500 mt-1">Generate and download academic reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map(({ title, description, action }) => (
          <div key={title} className="card">
            <h2 className="font-semibold mb-2">{title}</h2>
            <p className="text-sm text-slate-500 mb-4">{description}</p>
            <button className="btn-primary flex items-center gap-2" onClick={action}>
              <Download size={16} /> Download
            </button>
          </div>
        ))}

        <div className="card">
          <h2 className="font-semibold mb-2">Grades Report (JSON)</h2>
          <p className="text-sm text-slate-500 mb-4">
            View calculated grades for all students with attendance data
          </p>
          <button
            className="btn-secondary"
            onClick={async () => {
              const { data } = await api.get('/reports/grades');
              const blob = new Blob([JSON.stringify(data, null, 2)], {
                type: 'application/json',
              });
              const url = window.URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = 'grades-report.json';
              link.click();
            }}
          >
            Export JSON
          </button>
        </div>

        <div className="card">
          <h2 className="font-semibold mb-2">Attendance Report (PDF Data)</h2>
          <p className="text-sm text-slate-500 mb-4">
            Structured attendance data ready for PDF generation
          </p>
          <button
            className="btn-secondary"
            onClick={async () => {
              const { data } = await api.get('/reports/attendance/pdf');
              const blob = new Blob([JSON.stringify(data, null, 2)], {
                type: 'application/json',
              });
              const url = window.URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = 'attendance-pdf-data.json';
              link.click();
            }}
          >
            Export PDF Data
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
