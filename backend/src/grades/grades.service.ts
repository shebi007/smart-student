import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Mark } from '../entities/mark.entity';
import { GradingConfig } from '../entities/grading-config.entity';
import { MarkType } from '../common/enums';
import { AttendanceService } from '../attendance/attendance.service';

export interface GradeResult {
  studentId: number;
  totalObtained: number;
  totalMaximum: number;
  percentage: number;
  letterGrade: string;
  breakdown: {
    quizAverage: number;
    assignmentAverage: number;
    midterm: number;
    final: number;
  };
}

@Injectable()
export class GradesService {
  constructor(
    @InjectRepository(Mark)
    private marksRepo: Repository<Mark>,
    @InjectRepository(GradingConfig)
    private gradingRepo: Repository<GradingConfig>,
    private attendanceService: AttendanceService,
  ) {}

  async getGradeForStudent(studentId: number): Promise<GradeResult> {
    const marks = await this.marksRepo.find({ where: { studentId } });
    const configs = await this.getGradingConfig();

    const quizMarks = marks.filter((m) => m.type === MarkType.QUIZ);
    const assignmentMarks = marks.filter(
      (m) => m.type === MarkType.ASSIGNMENT,
    );
    const midtermMarks = marks.filter((m) => m.type === MarkType.MIDTERM);
    const finalMarks = marks.filter((m) => m.type === MarkType.FINAL);

    const avg = (items: Mark[]) => {
      if (!items.length) return 0;
      const total = items.reduce(
        (sum, m) => sum + (Number(m.score) / Number(m.maxScore)) * 100,
        0,
      );
      return total / items.length;
    };

    const quizAverage = avg(quizMarks);
    const assignmentAverage = avg(assignmentMarks);
    const midterm = midtermMarks.length
      ? (Number(midtermMarks[0].score) / Number(midtermMarks[0].maxScore)) * 100
      : 0;
    const final = finalMarks.length
      ? (Number(finalMarks[0].score) / Number(finalMarks[0].maxScore)) * 100
      : 0;

    const weights = { quiz: 0.15, assignment: 0.15, midterm: 0.3, final: 0.4 };
    const components = [
      { value: quizAverage, weight: weights.quiz, hasData: quizMarks.length > 0 },
      {
        value: assignmentAverage,
        weight: weights.assignment,
        hasData: assignmentMarks.length > 0,
      },
      { value: midterm, weight: weights.midterm, hasData: midtermMarks.length > 0 },
      { value: final, weight: weights.final, hasData: finalMarks.length > 0 },
    ];

    const activeComponents = components.filter((c) => c.hasData);
    const totalWeight = activeComponents.reduce((s, c) => s + c.weight, 0);
    const percentage =
      totalWeight > 0
        ? activeComponents.reduce(
            (s, c) => s + c.value * (c.weight / totalWeight),
            0,
          )
        : 0;

    const totalObtained = marks.reduce((s, m) => s + Number(m.score), 0);
    const totalMaximum = marks.reduce((s, m) => s + Number(m.maxScore), 0);

    return {
      studentId,
      totalObtained,
      totalMaximum,
      percentage: Math.round(percentage * 100) / 100,
      letterGrade: this.getLetterGrade(percentage, configs),
      breakdown: { quizAverage, assignmentAverage, midterm, final },
    };
  }

  async recalculateForStudent(studentId: number) {
    return this.getGradeForStudent(studentId);
  }

  async getGradingConfig() {
    let configs = await this.gradingRepo.find({ order: { minPercentage: 'DESC' } });
    if (!configs.length) {
      configs = await this.seedDefaultGrading();
    }
    return configs;
  }

  async updateGradingConfig(
    thresholds: Array<{ grade: string; minPercentage: number }>,
  ) {
    await this.gradingRepo.clear();
    const configs = thresholds.map((t) =>
      this.gradingRepo.create({
        grade: t.grade,
        minPercentage: t.minPercentage,
      }),
    );
    return this.gradingRepo.save(configs);
  }

  private getLetterGrade(
    percentage: number,
    configs: GradingConfig[],
  ): string {
    for (const config of configs) {
      if (percentage >= Number(config.minPercentage)) {
        return config.grade;
      }
    }
    return 'F';
  }

  private async seedDefaultGrading() {
    const defaults = [
      { grade: 'A', minPercentage: 85 },
      { grade: 'B', minPercentage: 70 },
      { grade: 'C', minPercentage: 55 },
      { grade: 'D', minPercentage: 40 },
      { grade: 'F', minPercentage: 0 },
    ];
    const configs = defaults.map((d) => this.gradingRepo.create(d));
    return this.gradingRepo.save(configs);
  }
}
