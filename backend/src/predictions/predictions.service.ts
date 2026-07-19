import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';
import { Prediction } from '../entities/prediction.entity';
import { MlTrainingRun } from '../entities/ml-training-run.entity';
import { Student } from '../entities/student.entity';
import { Mark } from '../entities/mark.entity';
import { MarkType } from '../common/enums';
import { RiskLevel } from '../common/enums';
import { AttendanceService } from '../attendance/attendance.service';
import { GradesService } from '../grades/grades.service';

@Injectable()
export class PredictionsService {
  constructor(
    @InjectRepository(Prediction)
    private predictionRepo: Repository<Prediction>,
    @InjectRepository(MlTrainingRun)
    private trainingRepo: Repository<MlTrainingRun>,
    @InjectRepository(Student)
    private studentsRepo: Repository<Student>,
    @InjectRepository(Mark)
    private marksRepo: Repository<Mark>,
    private attendanceService: AttendanceService,
    private gradesService: GradesService,
    private config: ConfigService,
  ) {}

  private get mlUrl() {
    return this.config.get('ML_SERVICE_URL', 'http://localhost:5000');
  }

  async extractFeatures(studentId: number) {
    const student = await this.studentsRepo.findOne({
      where: { id: studentId },
    });
    if (!student || student.deletedAt) {
      throw new NotFoundException('Student not found');
    }

    const marks = await this.marksRepo.find({ where: { studentId } });
    const attendance = await this.attendanceService.getSummary(studentId);

    const quizMarks = marks.filter((m) => m.type === MarkType.QUIZ);
    const assignmentMarks = marks.filter(
      (m) => m.type === MarkType.ASSIGNMENT,
    );
    const midtermMarks = marks.filter((m) => m.type === MarkType.MIDTERM);
    const finalMarks = marks.filter((m) => m.type === MarkType.FINAL);

    const avg = (items: Mark[]) => {
      if (!items.length) return 0;
      return (
        items.reduce(
          (s, m) => s + (Number(m.score) / Number(m.maxScore)) * 100,
          0,
        ) / items.length
      );
    };

    return {
      studentId,
      attendancePercentage: attendance.percentage,
      quizAverage: avg(quizMarks),
      assignmentAverage: avg(assignmentMarks),
      midtermScore: midtermMarks.length
        ? (Number(midtermMarks[0].score) / Number(midtermMarks[0].maxScore)) *
          100
        : 0,
      finalScore: finalMarks.length
        ? (Number(finalMarks[0].score) / Number(finalMarks[0].maxScore)) * 100
        : null,
    };
  }

  async predictForStudent(studentId: number) {
    const features = await this.extractFeatures(studentId);

    try {
      const { data } = await axios.post(`${this.mlUrl}/predict`, features);
      const prediction = this.predictionRepo.create({
        studentId,
        predictedGrade: data.predictedGrade,
        predictedPercentage: data.predictedPercentage,
        riskLevel: data.riskLevel as RiskLevel,
        confidence: data.confidence,
        modelVersion: data.modelVersion || '1.0',
      });
      return this.predictionRepo.save(prediction);
    } catch {
      return this.fallbackPrediction(studentId, features);
    }
  }

  async predictBulk() {
    const students = await this.studentsRepo.find();
    const results: Prediction[] = [];
    for (const student of students) {
      if (!student.deletedAt) {
        results.push(await this.predictForStudent(student.id));
      }
    }
    return results;
  }

  async trainModel() {
    const students = await this.studentsRepo.find();
    const trainingData = [];

    for (const student of students) {
      if (student.deletedAt) continue;
      const features = await this.extractFeatures(student.id);
      if (features.finalScore !== null) {
        trainingData.push({
          ...features,
          finalScore: features.finalScore,
        });
      }
    }

    try {
      const { data } = await axios.post(`${this.mlUrl}/train`, {
        data: trainingData,
      });

      await this.trainingRepo.save(
        this.trainingRepo.create({
          modelVersion: data.modelVersion,
          algorithm: data.algorithm,
          hyperparameters: data.hyperparameters,
          accuracy: data.metrics.accuracy,
          precision: data.metrics.precision,
          recall: data.metrics.recall,
          f1Score: data.metrics.f1Score,
        }),
      );

      return data;
    } catch (err) {
      throw new NotFoundException(
        'ML service unavailable. Start the Python ML service first.',
      );
    }
  }

  async getHistory(filters: {
    studentId?: number;
    riskLevel?: RiskLevel;
    startDate?: string;
    endDate?: string;
  }) {
    const where: Record<string, unknown> = {};
    if (filters.studentId) where.studentId = filters.studentId;
    if (filters.riskLevel) where.riskLevel = filters.riskLevel;
    if (filters.startDate && filters.endDate) {
      where.createdAt = Between(
        new Date(filters.startDate),
        new Date(filters.endDate),
      );
    }

    return this.predictionRepo.find({
      where,
      relations: ['student'],
      order: { createdAt: 'DESC' },
    });
  }

  async getStudentTrends(studentId: number) {
    return this.predictionRepo.find({
      where: { studentId },
      order: { createdAt: 'ASC' },
    });
  }

  async compareActual(studentId: number) {
    const predictions = await this.getStudentTrends(studentId);
    const grade = await this.gradesService.getGradeForStudent(studentId);

    if (predictions.length) {
      const latest = predictions[predictions.length - 1];
      latest.actualGrade = grade.letterGrade;
      latest.actualPercentage = grade.percentage;
      await this.predictionRepo.save(latest);
    }

    return {
      predictions,
      actual: grade,
    };
  }

  async getTrainingRuns() {
    return this.trainingRepo.find({ order: { createdAt: 'DESC' } });
  }

  async getAnalytics() {
    const total = await this.predictionRepo.count();
    const low = await this.predictionRepo.count({
      where: { riskLevel: RiskLevel.LOW },
    });
    const medium = await this.predictionRepo.count({
      where: { riskLevel: RiskLevel.MEDIUM },
    });
    const high = await this.predictionRepo.count({
      where: { riskLevel: RiskLevel.HIGH },
    });

    return { total, low, medium, high };
  }

  private async fallbackPrediction(
    studentId: number,
    features: Awaited<ReturnType<typeof this.extractFeatures>>,
  ) {
    const weights = {
      attendance: 0.2,
      quiz: 0.15,
      assignment: 0.15,
      midterm: 0.5,
    };
    const predictedPercentage =
      features.attendancePercentage * weights.attendance +
      features.quizAverage * weights.quiz +
      features.assignmentAverage * weights.assignment +
      features.midtermScore * weights.midterm;

    const configs = await this.gradesService.getGradingConfig();
    let predictedGrade = 'F';
    for (const config of configs) {
      if (predictedPercentage >= Number(config.minPercentage)) {
        predictedGrade = config.grade;
        break;
      }
    }

    let riskLevel = RiskLevel.HIGH;
    if (predictedPercentage >= 70) riskLevel = RiskLevel.LOW;
    else if (predictedPercentage >= 50) riskLevel = RiskLevel.MEDIUM;

    const prediction = this.predictionRepo.create({
      studentId,
      predictedGrade,
      predictedPercentage: Math.round(predictedPercentage * 100) / 100,
      riskLevel,
      confidence: 0.75,
      modelVersion: 'fallback-1.0',
    });

    return this.predictionRepo.save(prediction);
  }
}
