import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { config } from 'dotenv';
import { User } from '../entities/user.entity';
import { Student } from '../entities/student.entity';
import { Mark } from '../entities/mark.entity';
import { MarkAudit } from '../entities/mark-audit.entity';
import { Attendance } from '../entities/attendance.entity';
import { AttendanceCorrection } from '../entities/attendance-correction.entity';
import { GradingConfig } from '../entities/grading-config.entity';
import { AuthLog } from '../entities/auth-log.entity';
import { PasswordResetToken } from '../entities/password-reset-token.entity';
import { Prediction } from '../entities/prediction.entity';
import { MlTrainingRun } from '../entities/ml-training-run.entity';
import { UserRole, MarkType, AttendanceStatus } from '../common/enums';

config();

async function seed() {
  const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    username: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || 'test',
    database: process.env.DB_DATABASE || 'smart_student',
    entities: [
      User,
      AuthLog,
      PasswordResetToken,
      Student,
      Mark,
      MarkAudit,
      Attendance,
      AttendanceCorrection,
      GradingConfig,
      Prediction,
      MlTrainingRun,
    ],
    synchronize: true,
  });

  await dataSource.initialize();
  console.log('Database connected for seeding...');

  const userRepo = dataSource.getRepository(User);
  const studentRepo = dataSource.getRepository(Student);
  const markRepo = dataSource.getRepository(Mark);
  const attendanceRepo = dataSource.getRepository(Attendance);
  const gradingRepo = dataSource.getRepository(GradingConfig);

  const adminExists = await userRepo.findOne({
    where: { email: 'admin@smartstudent.edu' },
  });
  if (!adminExists) {
    await userRepo.save(
      userRepo.create({
        name: 'System Administrator',
        email: 'admin@smartstudent.edu',
        password: await bcrypt.hash('Admin@123', 12),
        role: UserRole.ADMINISTRATOR,
        emailVerified: true,
      }),
    );
    await userRepo.save(
      userRepo.create({
        name: 'Demo Teacher',
        email: 'teacher@smartstudent.edu',
        password: await bcrypt.hash('Teacher@123', 12),
        role: UserRole.TEACHER,
        emailVerified: true,
      }),
    );
    console.log('Demo users created');
  }

  const gradingCount = await gradingRepo.count();
  if (gradingCount === 0) {
    await gradingRepo.save([
      gradingRepo.create({ grade: 'A', minPercentage: 85 }),
      gradingRepo.create({ grade: 'B', minPercentage: 70 }),
      gradingRepo.create({ grade: 'C', minPercentage: 55 }),
      gradingRepo.create({ grade: 'D', minPercentage: 40 }),
      gradingRepo.create({ grade: 'F', minPercentage: 0 }),
    ]);
    console.log('Grading config seeded');
  }

  const studentCount = await studentRepo.count();
  if (studentCount === 0) {
    const students = await studentRepo.save([
      studentRepo.create({
        name: 'Ali Ahmed',
        rollNumber: 'CS-2021-001',
        email: 'ali@student.edu',
        contactNumber: '03001234567',
        program: 'BS Computer Science',
      }),
      studentRepo.create({
        name: 'Sara Khan',
        rollNumber: 'CS-2021-002',
        email: 'sara@student.edu',
        contactNumber: '03007654321',
        program: 'BS Computer Science',
      }),
      studentRepo.create({
        name: 'Usman Malik',
        rollNumber: 'CS-2021-003',
        email: 'usman@student.edu',
        contactNumber: '03009876543',
        program: 'BS Software Engineering',
      }),
      studentRepo.create({
        name: 'Fatima Noor',
        rollNumber: 'CS-2021-004',
        email: 'fatima@student.edu',
        contactNumber: '03001112222',
        program: 'BS Computer Science',
      }),
      studentRepo.create({
        name: 'Hamza Raza',
        rollNumber: 'CS-2021-005',
        email: 'hamza@student.edu',
        contactNumber: '03003334444',
        program: 'BS Software Engineering',
      }),
    ]);

    for (const student of students) {
      await markRepo.save([
        markRepo.create({
          studentId: student.id,
          type: MarkType.QUIZ,
          title: 'Quiz 1',
          score: 8 + Math.random() * 2,
          maxScore: 10,
        }),
        markRepo.create({
          studentId: student.id,
          type: MarkType.QUIZ,
          title: 'Quiz 2',
          score: 7 + Math.random() * 3,
          maxScore: 10,
        }),
        markRepo.create({
          studentId: student.id,
          type: MarkType.ASSIGNMENT,
          title: 'Assignment 1',
          score: 15 + Math.random() * 5,
          maxScore: 20,
        }),
        markRepo.create({
          studentId: student.id,
          type: MarkType.MIDTERM,
          title: 'Midterm',
          score: 35 + Math.random() * 15,
          maxScore: 50,
        }),
      ]);

      for (let i = 0; i < 20; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const statuses = [
          AttendanceStatus.PRESENT,
          AttendanceStatus.PRESENT,
          AttendanceStatus.PRESENT,
          AttendanceStatus.LATE,
          AttendanceStatus.ABSENT,
        ];
        await attendanceRepo.save(
          attendanceRepo.create({
            studentId: student.id,
            date: date.toISOString().split('T')[0],
            status: statuses[Math.floor(Math.random() * statuses.length)],
          }),
        );
      }
    }
    console.log('Sample students, marks, and attendance seeded');
  }

  await dataSource.destroy();
  console.log('Seeding complete!');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
