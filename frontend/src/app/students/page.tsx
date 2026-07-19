'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import api, { Student } from '@/lib/api';
import { Plus, Search, Upload, Trash2, Edit } from 'lucide-react';

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    rollNumber: '',
    email: '',
    contactNumber: '',
    program: '',
  });
  const [editId, setEditId] = useState<number | null>(null);
  const [message, setMessage] = useState('');

  const loadStudents = () => {
    api
      .get<Student[]>('/students', { params: { search } })
      .then((res) => setStudents(res.data));
  };

  useEffect(() => {
    loadStudents();
  }, [search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/students/${editId}`, form);
        setMessage('Student updated successfully');
      } else {
        await api.post('/students', form);
        setMessage('Student added successfully');
      }
      setShowForm(false);
      setEditId(null);
      setForm({
        name: '',
        rollNumber: '',
        email: '',
        contactNumber: '',
        program: '',
      });
      loadStudents();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || 'Operation failed';
      setMessage(Array.isArray(msg) ? msg[0] : msg);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Archive this student?')) return;
    await api.delete(`/students/${id}`);
    loadStudents();
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post('/students/import/csv', formData);
    setMessage(`Imported ${data.imported} students. Errors: ${data.errors.length}`);
    loadStudents();
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Student Management</h1>
          <p className="text-slate-500 mt-1">Add, edit, and manage student records</p>
        </div>
        <div className="flex gap-2">
          <label className="btn-secondary cursor-pointer flex items-center gap-2">
            <Upload size={16} /> Import CSV
            <input type="file" accept=".csv" className="hidden" onChange={handleImport} />
          </label>
          <button
            className="btn-primary flex items-center gap-2"
            onClick={() => {
              setShowForm(true);
              setEditId(null);
            }}
          >
            <Plus size={16} /> Add Student
          </button>
        </div>
      </div>

      {message && (
        <div className="bg-blue-50 text-blue-700 px-4 py-3 rounded-lg mb-4 text-sm">
          {message}
        </div>
      )}

      {showForm && (
        <div className="card mb-6">
          <h2 className="font-semibold mb-4">
            {editId ? 'Edit Student' : 'Add New Student'}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <input className="input-field" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input className="input-field" placeholder="Roll Number" value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: e.target.value })} required />
            <input className="input-field" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className="input-field" placeholder="Contact Number" value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} />
            <input className="input-field col-span-2" placeholder="Program" value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} required />
            <div className="col-span-2 flex gap-2">
              <button type="submit" className="btn-primary">Save</button>
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Search size={18} className="text-slate-400" />
          <input
            className="input-field max-w-sm"
            placeholder="Search by name, roll number, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="pb-3 font-medium">Roll No</th>
                <th className="pb-3 font-medium">Name</th>
                <th className="pb-3 font-medium">Program</th>
                <th className="pb-3 font-medium">Email</th>
                <th className="pb-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-b border-slate-100">
                  <td className="py-3 font-mono text-xs">{s.rollNumber}</td>
                  <td className="py-3 font-medium">{s.name}</td>
                  <td className="py-3">{s.program}</td>
                  <td className="py-3 text-slate-500">{s.email || '-'}</td>
                  <td className="py-3">
                    <div className="flex gap-2">
                      <button
                        className="text-primary-600 hover:text-primary-700"
                        onClick={() => {
                          setEditId(s.id);
                          setForm({
                            name: s.name,
                            rollNumber: s.rollNumber,
                            email: s.email || '',
                            contactNumber: s.contactNumber || '',
                            program: s.program,
                          });
                          setShowForm(true);
                        }}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        className="text-red-500 hover:text-red-700"
                        onClick={() => handleDelete(s.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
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
