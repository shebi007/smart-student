'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api, { Prediction } from '@/lib/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState({ total: 0, low: 0, medium: 0, high: 0 });
  const [history, setHistory] = useState<Prediction[]>([]);
  const [riskFilter, setRiskFilter] = useState('');

  useEffect(() => {
    api.get('/predictions/analytics').then((res) => setAnalytics(res.data));
    loadHistory();
  }, [riskFilter]);

  const loadHistory = () => {
    api
      .get<Prediction[]>('/predictions/history', {
        params: riskFilter ? { riskLevel: riskFilter } : {},
      })
      .then((res) => setHistory(res.data));
  };

  const pieData = [
    { name: 'Low Risk', value: analytics.low, color: '#22c55e' },
    { name: 'Medium Risk', value: analytics.medium, color: '#eab308' },
    { name: 'High Risk', value: analytics.high, color: '#ef4444' },
  ];

  const trendData = history.slice(0, 10).map((p) => ({
    name: p.student?.rollNumber || `#${p.studentId}`,
    percentage: p.predictedPercentage,
  }));

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Prediction Analytics</h1>
        <p className="text-slate-500 mt-1">Track prediction trends and risk distribution</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h2 className="font-semibold mb-4">Risk Distribution</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="font-semibold mb-4">Recent Predicted Percentages</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={11} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="percentage" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Prediction History</h2>
          <select
            className="input-field max-w-[160px]"
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
          >
            <option value="">All Risk Levels</option>
            <option value="low">Low Risk</option>
            <option value="medium">Medium Risk</option>
            <option value="high">High Risk</option>
          </select>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b">
              <th className="pb-3">Date</th>
              <th className="pb-3">Student</th>
              <th className="pb-3">Predicted</th>
              <th className="pb-3">Risk</th>
              <th className="pb-3">Model</th>
            </tr>
          </thead>
          <tbody>
            {history.map((p) => (
              <tr key={p.id} className="border-b border-slate-100">
                <td className="py-3 text-xs">{new Date(p.createdAt).toLocaleDateString()}</td>
                <td className="py-3">{p.student?.name || `#${p.studentId}`}</td>
                <td className="py-3">{p.predictedGrade} ({p.predictedPercentage}%)</td>
                <td className="py-3 capitalize">{p.riskLevel}</td>
                <td className="py-3 text-xs text-slate-500">{p.modelVersion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
