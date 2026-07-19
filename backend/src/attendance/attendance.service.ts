import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Attendance } from '../entities/attendance.entity';
import { AttendanceCorrection } from '../entities/attendance-correction.entity';
import { Student } from '../entities/student.entity';
import { AttendanceStatus } from '../common/enums';
import {
  RecordAttendanceDto,
  BatchAttendanceDto,
  CorrectAttendanceDto,
  AttendanceQueryDto,
} from './dto/attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance)
    private attendanceRepo: Repository<Attendance>,
    @InjectRepository(AttendanceCorrection)
    private correctionRepo: Repository<AttendanceCorrection>,
    @InjectRepository(Student)
    private studentsRepo: Repository<Student>,
  ) {}

  async record(dto: RecordAttendanceDto) {
    await this.validateStudent(dto.studentId);
    const existing = await this.attendanceRepo.findOne({
      where: { studentId: dto.studentId, date: dto.date },
    });

    if (existing) {
      existing.status = dto.status;
      return this.attendanceRepo.save(existing);
    }

    return this.attendanceRepo.save(this.attendanceRepo.create(dto));
  }

  async batchRecord(dto: BatchAttendanceDto) {
    const results: Attendance[] = [];
    for (const record of dto.records) {
      results.push(
        await this.record({
          studentId: record.studentId,
          date: dto.date,
          status: record.status,
        }),
      );
    }
    return results;
  }

  async correct(
    id: number,
    dto: CorrectAttendanceDto,
    userId: number,
  ) {
    const attendance = await this.attendanceRepo.findOne({ where: { id } });
    if (!attendance) {
      throw new NotFoundException('Attendance record not found');
    }

    const oldStatus = attendance.status;
    attendance.status = dto.status;
    await this.attendanceRepo.save(attendance);

    await this.correctionRepo.save(
      this.correctionRepo.create({
        attendanceId: id,
        userId,
        oldStatus,
        newStatus: dto.status,
        reason: dto.reason,
      }),
    );

    return attendance;
  }

  async findAll(query: AttendanceQueryDto) {
    const where: Record<string, unknown> = {};
    if (query.studentId) where.studentId = query.studentId;
    if (query.startDate && query.endDate) {
      where.date = Between(query.startDate, query.endDate);
    }

    return this.attendanceRepo.find({
      where,
      relations: ['student'],
      order: { date: 'DESC' },
    });
  }

  async getSummary(studentId: number, startDate?: string, endDate?: string) {
    await this.validateStudent(studentId);

    const qb = this.attendanceRepo
      .createQueryBuilder('a')
      .where('a.studentId = :studentId', { studentId });

    if (startDate && endDate) {
      qb.andWhere('a.date BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    }

    const records = await qb.getMany();
    const total = records.length;
    const present = records.filter(
      (r) =>
        r.status === AttendanceStatus.PRESENT ||
        r.status === AttendanceStatus.LATE,
    ).length;
    const percentage = total > 0 ? (present / total) * 100 : 0;
    const warning = percentage < 75 && total > 0;

    return {
      studentId,
      total,
      present,
      absent: records.filter((r) => r.status === AttendanceStatus.ABSENT)
        .length,
      late: records.filter((r) => r.status === AttendanceStatus.LATE).length,
      percentage: Math.round(percentage * 100) / 100,
      warning,
    };
  }

  async getWeeklySummary(studentId: number) {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 7);
    return this.getSummary(
      studentId,
      start.toISOString().split('T')[0],
      end.toISOString().split('T')[0],
    );
  }

  async getMonthlySummary(studentId: number) {
    const end = new Date();
    const start = new Date();
    start.setMonth(start.getMonth() - 1);
    return this.getSummary(
      studentId,
      start.toISOString().split('T')[0],
      end.toISOString().split('T')[0],
    );
  }

  private async validateStudent(studentId: number) {
    const student = await this.studentsRepo.findOne({
      where: { id: studentId },
    });
    if (!student || student.deletedAt) {
      throw new NotFoundException('Student not found');
    }
  }
}
