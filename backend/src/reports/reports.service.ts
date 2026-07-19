import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Student } from '../entities/student.entity';
import { Attendance } from '../entities/attendance.entity';
import { Prediction } from '../entities/prediction.entity';
import { AttendanceService } from '../attendance/attendance.service';
import { GradesService } from '../grades/grades.service';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Student)
    private studentsRepo: Repository<Student>,
    @InjectRepository(Attendance)
    private attendanceRepo: Repository<Attendance>,
    @InjectRepository(Prediction)
    private predictionRepo: Repository<Prediction>,
    private attendanceService: AttendanceService,
    private gradesService: GradesService,
  ) {}

  async attendanceCsv(startDate?: string, endDate?: string) {
    const where: Record<string, unknown> = {};
    if (startDate && endDate) {
      where.date = Between(startDate, endDate);
    }

    const records = await this.attendanceRepo.find({
      where,
      relations: ['student'],
      order: { date: 'ASC' },
    });

    const header = 'Date,Roll Number,Student Name,Status,Program\n';
    const rows = records
      .map(
        (r) =>
          `${r.date},${r.student.rollNumber},"${r.student.name}",${r.status},${r.student.program}`,
      )
      .join('\n');

    return header + rows;
  }

  async attendancePdfData(startDate?: string, endDate?: string) {
    const records = await this.attendanceRepo.find({
      where:
        startDate && endDate
          ? { date: Between(startDate, endDate) }
          : {},
      relations: ['student'],
      order: { date: 'ASC' },
    });

    return {
      title: 'Attendance Report',
      generatedAt: new Date().toISOString(),
      records: records.map((r) => ({
        date: r.date,
        rollNumber: r.student.rollNumber,
        name: r.student.name,
        status: r.status,
        program: r.student.program,
      })),
    };
  }

  async gradesReport() {
    const students = await this.studentsRepo.find();
    const report = [];

    for (const student of students) {
      if (student.deletedAt) continue;
      const grade = await this.gradesService.getGradeForStudent(student.id);
      const attendance = await this.attendanceService.getSummary(student.id);
      report.push({
        rollNumber: student.rollNumber,
        name: student.name,
        program: student.program,
        percentage: grade.percentage,
        letterGrade: grade.letterGrade,
        attendancePercentage: attendance.percentage,
      });
    }

    return report;
  }

  async predictionsCsv(filters: {
    riskLevel?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const where: Record<string, unknown> = {};
    if (filters.riskLevel) where.riskLevel = filters.riskLevel;
    if (filters.startDate && filters.endDate) {
      where.createdAt = Between(
        new Date(filters.startDate),
        new Date(filters.endDate),
      );
    }

    const predictions = await this.predictionRepo.find({
      where,
      relations: ['student'],
      order: { createdAt: 'DESC' },
    });

    const header =
      'Date,Roll Number,Student Name,Predicted Grade,Predicted %,Risk Level,Confidence\n';
    const rows = predictions
      .map(
        (p) =>
          `${p.createdAt.toISOString()},${p.student.rollNumber},"${p.student.name}",${p.predictedGrade},${p.predictedPercentage},${p.riskLevel},${p.confidence}`,
      )
      .join('\n');

    return header + rows;
  }
}
