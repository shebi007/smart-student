import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { StudentsModule } from './students/students.module';
import { MarksModule } from './marks/marks.module';
import { AttendanceModule } from './attendance/attendance.module';
import { GradesModule } from './grades/grades.module';
import { PredictionsModule } from './predictions/predictions.module';
import { ReportsModule } from './reports/reports.module';
import { User } from './entities/user.entity';
import { AuthLog } from './entities/auth-log.entity';
import { PasswordResetToken } from './entities/password-reset-token.entity';
import { Student } from './entities/student.entity';
import { Mark } from './entities/mark.entity';
import { MarkAudit } from './entities/mark-audit.entity';
import { Attendance } from './entities/attendance.entity';
import { AttendanceCorrection } from './entities/attendance-correction.entity';
import { GradingConfig } from './entities/grading-config.entity';
import { Prediction } from './entities/prediction.entity';
import { MlTrainingRun } from './entities/ml-training-run.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get('DB_HOST', '127.0.0.1'),
        port: parseInt(config.get('DB_PORT', '3306'), 10),
        username: config.get('DB_USERNAME', 'root'),
        password: config.get('DB_PASSWORD', 'test'),
        database: config.get('DB_DATABASE', 'smart_student'),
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
      }),
    }),
    AuthModule,
    UsersModule,
    StudentsModule,
    MarksModule,
    AttendanceModule,
    GradesModule,
    PredictionsModule,
    ReportsModule,
  ],
})
export class AppModule {}
