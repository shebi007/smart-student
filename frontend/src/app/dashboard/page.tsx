'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api, { Student, Prediction } from '@/lib/api';
import { Users, AlertTriangle, Brain, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    students: 0,
    highRisk: 0,
    predictions: 0,
    avgGrade: 0,
  });
  const [recentPredictions, setRecentPredictions] = useState<Prediction[]>([]);

  useEffect(() => {
    Promise.all([
      api.get<Student[]>('/students'),
      api.get<Prediction[]>('/predictions/history'),
      api.get('/predictions/analytics'),
      api.get('/reports/grades'),
    ]).then(([studentsRes, historyRes, analyticsRes, gradesRes]) => {
      const grades = gradesRes.data as Array<{ percentage: number }>;
      const avg =
        grades.length > 0
          ? grades.reduce((s, g) => s + g.percentage, 0) / grades.length
          : 0;

      setStats({
        students: studentsRes.data.length,
        highRisk: analyticsRes.data.high,
        predictions: analyticsRes.data.total,
        avgGrade: Math.round(avg * 100) / 100,
      });
      setRecentPredictions(historyRes.data.slice(0, 5));
    });
  }, []);

  const statCards = [
    {
      label: 'Total Students',
      value: stats.students,
      icon: Users,
      color: 'bg-blue-500',
      href: '/students',
    },
    {
      label: 'High Risk Students',
      value: stats.highRisk,
      icon: AlertTriangle,
      color: 'bg-red-500',
      href: '/predictions',
    },
    {
      label: 'Predictions Made',
      value: stats.predictions,
      icon: Brain,
      color: 'bg-purple-500',
      href: '/analytics',
    },
    {
      label: 'Average Grade %',
      value: `${stats.avgGrade}%`,
      icon: TrendingUp,
      color: 'bg-green-500',
      href: '/grades',
    },
  ];

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">
          Overview of student performance and predictions
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map(({ label, value, icon: Icon, color, href }) => (
          <Link key={label} href={href} className="card hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="text-2xl font-bold mt-1">{value}</p>
              </div>
              <div className={`${color} p-3 rounded-lg text-white`}>
                <Icon size={24} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { href: '/students', label: 'Add Student' },
              { href: '/marks', label: 'Enter Marks' },
              { href: '/attendance', label: 'Record Attendance' },
              { href: '/predictions', label: 'Run Predictions' },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="btn-secondary text-center text-sm"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Recent Predictions</h2>
          {recentPredictions.length === 0 ? (
            <p className="text-slate-500 text-sm">
              No predictions yet.{' '}
              <Link href="/predictions" className="text-primary-600">
                Generate predictions
              </Link>
            </p>
          ) : (
            <div className="space-y-3">
              {recentPredictions.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0"
                >
                  <div>
                    <p className="font-medium text-sm">
                      {p.student?.name || `Student #${p.studentId}`}
                    </p>
                    <p className="text-xs text-slate-500">
                      Grade: {p.predictedGrade} · {p.predictedPercentage}%
                    </p>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded-full capitalize ${
                      p.riskLevel === 'high'
                        ? 'bg-red-100 text-red-700'
                        : p.riskLevel === 'medium'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {p.riskLevel} risk
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
