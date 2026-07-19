'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api from '@/lib/api';

interface GradeReport {
  rollNumber: string;
  name: string;
  program: string;
  percentage: number;
  letterGrade: string;
  attendancePercentage: number;
}

export default function GradesPage() {
  const [grades, setGrades] = useState<GradeReport[]>([]);

  useEffect(() => {
    api.get<GradeReport[]>('/reports/grades').then((res) => setGrades(res.data));
  }, []);

  const gradeColor = (grade: string) => {
    const colors: Record<string, string> = {
      A: 'bg-green-100 text-green-800',
      B: 'bg-blue-100 text-blue-800',
      C: 'bg-yellow-100 text-yellow-800',
      D: 'bg-orange-100 text-orange-800',
      F: 'bg-red-100 text-red-800',
    };
    return colors[grade] || 'bg-slate-100';
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Grade Calculation</h1>
        <p className="text-slate-500 mt-1">
          Automatically calculated grades based on assessment components
        </p>
      </div>

      <div className="card mb-6">
        <h2 className="font-semibold mb-2">Grading Scale</h2>
        <div className="flex gap-4 text-sm">
          {[
            { grade: 'A', min: '≥85%' },
            { grade: 'B', min: '≥70%' },
            { grade: 'C', min: '≥55%' },
            { grade: 'D', min: '≥40%' },
            { grade: 'F', min: '<40%' },
          ].map(({ grade, min }) => (
            <span key={grade} className={`px-3 py-1 rounded-full ${gradeColor(grade)}`}>
              {grade}: {min}
            </span>
          ))}
        </div>
      </div>

      <div className="card">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b">
              <th className="pb-3">Roll No</th>
              <th className="pb-3">Name</th>
              <th className="pb-3">Program</th>
              <th className="pb-3">Percentage</th>
              <th className="pb-3">Grade</th>
              <th className="pb-3">Attendance</th>
            </tr>
          </thead>
          <tbody>
            {grades.map((g) => (
              <tr key={g.rollNumber} className="border-b border-slate-100">
                <td className="py-3 font-mono text-xs">{g.rollNumber}</td>
                <td className="py-3 font-medium">{g.name}</td>
                <td className="py-3">{g.program}</td>
                <td className="py-3">{g.percentage}%</td>
                <td className="py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${gradeColor(g.letterGrade)}`}>
                    {g.letterGrade}
                  </span>
                </td>
                <td className="py-3">{g.attendancePercentage}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
