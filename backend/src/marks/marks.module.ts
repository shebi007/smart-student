import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarksService } from './marks.service';
import { MarksController } from './marks.controller';
import { Mark } from '../entities/mark.entity';
import { MarkAudit } from '../entities/mark-audit.entity';
import { Student } from '../entities/student.entity';
import { GradesModule } from '../grades/grades.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Mark, MarkAudit, Student]),
    forwardRef(() => GradesModule),
  ],
  controllers: [MarksController],
  providers: [MarksService],
  exports: [MarksService],
})
export class MarksModule {}
