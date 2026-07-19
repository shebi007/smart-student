'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api, { Student, Prediction } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Brain, AlertTriangle } from 'lucide-react';

export default function PredictionsPage() {
  const { isAdmin } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const loadData = () => {
    api.get<Student[]>('/students').then((res) => setStudents(res.data));
    api.get<Prediction[]>('/predictions/history').then((res) => setPredictions(res.data));
  };

  useEffect(() => {
    loadData();
  }, []);

  const predictOne = async (studentId: number) => {
    setLoading(true);
    try {
      await api.post(`/predictions/student/${studentId}`);
      setMessage('Prediction generated successfully');
      loadData();
    } catch {
      setMessage('Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  const predictBulk = async () => {
    setLoading(true);
    try {
      await api.post('/predictions/bulk');
      setMessage('Bulk predictions completed');
      loadData();
    } catch {
      setMessage('Bulk prediction failed');
    } finally {
      setLoading(false);
    }
  };

  const trainModel = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/predictions/train');
      setMessage(`Model trained! Accuracy: ${(data.metrics.accuracy * 100).toFixed(1)}%`);
    } catch {
      setMessage('Training failed. Ensure ML service is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  const riskBadge = (level: string) => {
    const styles: Record<string, string> = {
      low: 'bg-green-100 text-green-700',
      medium: 'bg-yellow-100 text-yellow-700',
      high: 'bg-red-100 text-red-700',
    };
    return styles[level] || 'bg-slate-100';
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">ML Performance Predictions</h1>
          <p className="text-slate-500 mt-1">
            Predict student outcomes and identify at-risk students
          </p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <button className="btn-secondary" onClick={trainModel} disabled={loading}>
              Train Model
            </button>
          )}
          <button className="btn-primary flex items-center gap-2" onClick={predictBulk} disabled={loading}>
            <Brain size={16} /> Predict All
          </button>
        </div>
      </div>

      {message && (
        <div className="bg-blue-50 text-blue-700 px-4 py-3 rounded-lg mb-4 text-sm">{message}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {['low', 'medium', 'high'].map((level) => {
          const count = predictions.filter((p) => p.riskLevel === level).length;
          return (
            <div key={level} className="card">
              <div className="flex items-center gap-3">
                <AlertTriangle
                  size={20}
                  className={
                    level === 'high'
                      ? 'text-red-500'
                      : level === 'medium'
                        ? 'text-yellow-500'
                        : 'text-green-500'
                  }
                />
                <div>
                  <p className="text-sm text-slate-500 capitalize">{level} Risk</p>
                  <p className="text-2xl font-bold">{count}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b">
              <th className="pb-3">Student</th>
              <th className="pb-3">Predicted Grade</th>
              <th className="pb-3">Predicted %</th>
              <th className="pb-3">Risk Level</th>
              <th className="pb-3">Confidence</th>
              <th className="pb-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => {
              const latest = predictions.find((p) => p.studentId === s.id);
              return (
                <tr key={s.id} className="border-b border-slate-100">
                  <td className="py-3">
                    <p className="font-medium">{s.name}</p>
                    <p className="text-xs text-slate-500">{s.rollNumber}</p>
                  </td>
                  <td className="py-3">{latest?.predictedGrade || '-'}</td>
                  <td className="py-3">{latest?.predictedPercentage ?? '-'}%</td>
                  <td className="py-3">
                    {latest ? (
                      <span className={`px-2 py-1 rounded-full text-xs capitalize ${riskBadge(latest.riskLevel)}`}>
                        {latest.riskLevel}
                      </span>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="py-3">
                    {latest ? `${(latest.confidence * 100).toFixed(1)}%` : '-'}
                  </td>
                  <td className="py-3">
                    <button
                      className="text-primary-600 text-xs hover:underline"
                      onClick={() => predictOne(s.id)}
                      disabled={loading}
                    >
                      Predict
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
