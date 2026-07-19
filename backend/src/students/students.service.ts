import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { parse } from 'csv-parse/sync';
import { Student } from '../entities/student.entity';
import {
  CreateStudentDto,
  UpdateStudentDto,
  StudentQueryDto,
} from './dto/student.dto';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student)
    private studentsRepo: Repository<Student>,
  ) {}

  async create(dto: CreateStudentDto) {
    const existing = await this.studentsRepo.findOne({
      where: { rollNumber: dto.rollNumber },
      withDeleted: true,
    });
    if (existing && !existing.deletedAt) {
      throw new ConflictException('Roll number already exists');
    }

    const student = this.studentsRepo.create(dto);
    return this.studentsRepo.save(student);
  }

  async findAll(query: StudentQueryDto) {
    const qb = this.studentsRepo
      .createQueryBuilder('student')
      .where('student.deletedAt IS NULL');

    if (query.search) {
      qb.andWhere(
        '(student.name LIKE :search OR student.rollNumber LIKE :search OR student.email LIKE :search)',
        { search: `%${query.search}%` },
      );
    }

    if (query.program) {
      qb.andWhere('student.program = :program', { program: query.program });
    }

    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = query.sortOrder || 'DESC';
    qb.orderBy(`student.${sortBy}`, sortOrder);

    return qb.getMany();
  }

  async findOne(id: number) {
    const student = await this.studentsRepo.findOne({
      where: { id },
      relations: ['marks', 'attendanceRecords', 'predictions'],
    });
    if (!student || student.deletedAt) {
      throw new NotFoundException('Student not found');
    }
    return student;
  }

  async update(id: number, dto: UpdateStudentDto) {
    const student = await this.findOne(id);

    if (dto.rollNumber && dto.rollNumber !== student.rollNumber) {
      const existing = await this.studentsRepo.findOne({
        where: { rollNumber: dto.rollNumber },
      });
      if (existing) {
        throw new ConflictException('Roll number already exists');
      }
    }

    Object.assign(student, dto);
    return this.studentsRepo.save(student);
  }

  async softDelete(id: number) {
    const student = await this.findOne(id);
    await this.studentsRepo.softRemove(student);
    return { message: 'Student archived successfully' };
  }

  async bulkImport(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('CSV file is required');
    }

    const records = parse(file.buffer.toString(), {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as Array<Record<string, string>>;

    const imported: Student[] = [];
    const errors: string[] = [];

    for (const [index, row] of records.entries()) {
      try {
        const dto: CreateStudentDto = {
          name: row.name || row.Name,
          rollNumber: row.rollNumber || row['Roll Number'] || row.roll_number,
          email: row.email || row.Email,
          contactNumber: row.contactNumber || row['Contact Number'],
          program: row.program || row.Program,
        };

        if (!dto.name || !dto.rollNumber || !dto.program) {
          errors.push(`Row ${index + 2}: Missing required fields`);
          continue;
        }

        imported.push(await this.create(dto));
      } catch (err) {
        errors.push(
          `Row ${index + 2}: ${err instanceof Error ? err.message : 'Error'}`,
        );
      }
    }

    return { imported: imported.length, errors };
  }
}
