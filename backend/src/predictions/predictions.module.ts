import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PredictionsService } from './predictions.service';
import { PredictionsController } from './predictions.controller';
import { Prediction } from '../entities/prediction.entity';
import { MlTrainingRun } from '../entities/ml-training-run.entity';
import { Student } from '../entities/student.entity';
import { Mark } from '../entities/mark.entity';
import { AttendanceModule } from '../attendance/attendance.module';
import { GradesModule } from '../grades/grades.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Prediction,
      MlTrainingRun,
      Student,
      Mark,
    ]),
    AttendanceModule,
    GradesModule,
  ],
  controllers: [PredictionsController],
  providers: [PredictionsService],
  exports: [PredictionsService],
})
export class PredictionsModule {}
