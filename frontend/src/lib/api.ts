import axios from 'axios';
import Cookies from 'js-cookie';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
});

api.interceptors.request.use((config) => {
  const token = Cookies.get('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'teacher' | 'administrator';
}

export interface Student {
  id: number;
  name: string;
  rollNumber: string;
  email?: string;
  contactNumber?: string;
  program: string;
}

export interface Prediction {
  id: number;
  studentId: number;
  predictedGrade: string;
  predictedPercentage: number;
  riskLevel: 'low' | 'medium' | 'high';
  confidence: number;
  modelVersion: string;
  createdAt: string;
  student?: Student;
}
