import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Mark } from '../entities/mark.entity';
import { MarkAudit } from '../entities/mark-audit.entity';
import { Student } from '../entities/student.entity';
import {
  CreateMarkDto,
  UpdateMarkDto,
  BatchMarkEntryDto,
} from './dto/mark.dto';
import { GradesService } from '../grades/grades.service';

@Injectable()
export class MarksService {
  constructor(
    @InjectRepository(Mark)
    private marksRepo: Repository<Mark>,
    @InjectRepository(MarkAudit)
    private auditRepo: Repository<MarkAudit>,
    @InjectRepository(Student)
    private studentsRepo: Repository<Student>,
    private gradesService: GradesService,
  ) {}

  async create(dto: CreateMarkDto, userId: number) {
    await this.validateStudent(dto.studentId);
    this.validateScore(dto.score, dto.maxScore);

    const mark = this.marksRepo.create({
      ...dto,
      weight: dto.weight ?? 1,
    });
    const saved = await this.marksRepo.save(mark);
    await this.gradesService.recalculateForStudent(dto.studentId);
    return saved;
  }

  async update(id: number, dto: UpdateMarkDto, userId: number) {
    const mark = await this.marksRepo.findOne({ where: { id } });
    if (!mark) {
      throw new NotFoundException('Mark not found');
    }

    const oldScore = Number(mark.score);
    if (dto.score !== undefined) {
      this.validateScore(dto.score, dto.maxScore ?? Number(mark.maxScore));
      mark.score = dto.score;
    }
    if (dto.maxScore !== undefined) {
      mark.maxScore = dto.maxScore;
    }

    const saved = await this.marksRepo.save(mark);

    if (dto.score !== undefined && dto.score !== oldScore) {
      await this.auditRepo.save(
        this.auditRepo.create({
          markId: id,
          userId,
          oldScore,
          newScore: dto.score,
          reason: dto.reason || 'Mark updated',
        }),
      );
    }

    await this.gradesService.recalculateForStudent(mark.studentId);
    return saved;
  }

  async batchEntry(dto: BatchMarkEntryDto, userId: number) {
    const results: Mark[] = [];
    for (const entry of dto.entries) {
      this.validateScore(entry.score, dto.maxScore);
      const mark = await this.create(
        {
          studentId: entry.studentId,
          type: dto.type,
          title: dto.title,
          score: entry.score,
          maxScore: dto.maxScore,
          submissionDate: entry.submissionDate,
        },
        userId,
      );
      results.push(mark);
    }
    return results;
  }

  async findByStudent(studentId: number) {
    await this.validateStudent(studentId);
    return this.marksRepo.find({
      where: { studentId },
      order: { createdAt: 'DESC' },
    });
  }

  async getAuditTrail(markId: number) {
    return this.auditRepo.find({
      where: { markId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  private validateScore(score: number, maxScore: number) {
    if (score > maxScore) {
      throw new BadRequestException(
        `Score (${score}) cannot exceed maximum (${maxScore})`,
      );
    }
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
