'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api, { Student } from '@/lib/api';

interface Mark {
  id: number;
  type: string;
  title: string;
  score: number;
  maxScore: number;
}

export default function MarksPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<number | ''>('');
  const [marks, setMarks] = useState<Mark[]>([]);
  const [form, setForm] = useState({
    type: 'quiz',
    title: '',
    score: '',
    maxScore: '10',
  });
  const [batchMode, setBatchMode] = useState(false);
  const [batchScores, setBatchScores] = useState<Record<number, string>>({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get<Student[]>('/students').then((res) => setStudents(res.data));
  }, []);

  useEffect(() => {
    if (selectedStudent) {
      api
        .get<Mark[]>(`/marks/student/${selectedStudent}`)
        .then((res) => setMarks(res.data));
    }
  }, [selectedStudent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    try {
      await api.post('/marks', {
        studentId: Number(selectedStudent),
        type: form.type,
        title: form.title || form.type,
        score: parseFloat(form.score),
        maxScore: parseFloat(form.maxScore),
      });
      setMessage('Mark saved successfully');
      setForm({ ...form, score: '', title: '' });
      const res = await api.get<Mark[]>(`/marks/student/${selectedStudent}`);
      setMarks(res.data);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || 'Failed to save mark';
      setMessage(Array.isArray(msg) ? msg[0] : msg);
    }
  };

  const handleBatchSubmit = async () => {
    try {
      await api.post('/marks/batch', {
        type: form.type,
        title: form.title || form.type,
        maxScore: parseFloat(form.maxScore),
        entries: students.map((s) => ({
          studentId: s.id,
          score: parseFloat(batchScores[s.id] || '0'),
        })),
      });
      setMessage('Batch marks saved successfully');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || 'Batch entry failed';
      setMessage(Array.isArray(msg) ? msg[0] : msg);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Marks Management</h1>
        <p className="text-slate-500 mt-1">Enter quiz, assignment, midterm, and final marks</p>
      </div>

      {message && (
        <div className="bg-blue-50 text-blue-700 px-4 py-3 rounded-lg mb-4 text-sm">{message}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex gap-2 mb-4">
            <button
              className={`px-3 py-1 rounded text-sm ${!batchMode ? 'bg-primary-600 text-white' : 'bg-slate-100'}`}
              onClick={() => setBatchMode(false)}
            >
              Single Entry
            </button>
            <button
              className={`px-3 py-1 rounded text-sm ${batchMode ? 'bg-primary-600 text-white' : 'bg-slate-100'}`}
              onClick={() => setBatchMode(true)}
            >
              Batch Entry
            </button>
          </div>

          {!batchMode ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <select
                className="input-field"
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value ? Number(e.target.value) : '')}
                required
              >
                <option value="">Select Student</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.rollNumber} - {s.name}
                  </option>
                ))}
              </select>
              <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="quiz">Quiz</option>
                <option value="assignment">Assignment</option>
                <option value="midterm">Midterm</option>
                <option value="final">Final</option>
              </select>
              <input className="input-field" placeholder="Title (optional)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <div className="grid grid-cols-2 gap-4">
                <input className="input-field" type="number" placeholder="Score" value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} required />
                <input className="input-field" type="number" placeholder="Max Score" value={form.maxScore} onChange={(e) => setForm({ ...form, maxScore: e.target.value })} required />
              </div>
              <button type="submit" className="btn-primary">Save Mark</button>
            </form>
          ) : (
            <div className="space-y-4">
              <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="quiz">Quiz</option>
                <option value="assignment">Assignment</option>
                <option value="midterm">Midterm</option>
                <option value="final">Final</option>
              </select>
              <input className="input-field" type="number" placeholder="Max Score" value={form.maxScore} onChange={(e) => setForm({ ...form, maxScore: e.target.value })} />
              <div className="max-h-64 overflow-y-auto space-y-2">
                {students.map((s) => (
                  <div key={s.id} className="flex items-center gap-2">
                    <span className="text-sm w-40 truncate">{s.name}</span>
                    <input
                      className="input-field"
                      type="number"
                      placeholder="Score"
                      value={batchScores[s.id] || ''}
                      onChange={(e) => setBatchScores({ ...batchScores, [s.id]: e.target.value })}
                    />
                  </div>
                ))}
              </div>
              <button className="btn-primary" onClick={handleBatchSubmit}>Save All Marks</button>
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="font-semibold mb-4">Student Marks History</h2>
          {!selectedStudent ? (
            <p className="text-slate-500 text-sm">Select a student to view marks</p>
          ) : marks.length === 0 ? (
            <p className="text-slate-500 text-sm">No marks recorded yet</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b">
                  <th className="pb-2">Type</th>
                  <th className="pb-2">Title</th>
                  <th className="pb-2">Score</th>
                </tr>
              </thead>
              <tbody>
                {marks.map((m) => (
                  <tr key={m.id} className="border-b border-slate-100">
                    <td className="py-2 capitalize">{m.type}</td>
                    <td className="py-2">{m.title}</td>
                    <td className="py-2">{m.score}/{m.maxScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
