import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { PredictionsService } from './predictions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole, RiskLevel } from '../common/enums';

@Controller('predictions')
@UseGuards(JwtAuthGuard)
export class PredictionsController {
  constructor(private predictionsService: PredictionsService) {}

  @Post('train')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMINISTRATOR)
  train() {
    return this.predictionsService.trainModel();
  }

  @Post('student/:studentId')
  predictOne(@Param('studentId', ParseIntPipe) studentId: number) {
    return this.predictionsService.predictForStudent(studentId);
  }

  @Post('bulk')
  predictBulk() {
    return this.predictionsService.predictBulk();
  }

  @Get('history')
  getHistory(
    @Query('studentId') studentId?: string,
    @Query('riskLevel') riskLevel?: RiskLevel,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.predictionsService.getHistory({
      studentId: studentId ? parseInt(studentId, 10) : undefined,
      riskLevel,
      startDate,
      endDate,
    });
  }

  @Get('student/:studentId/trends')
  getTrends(@Param('studentId', ParseIntPipe) studentId: number) {
    return this.predictionsService.getStudentTrends(studentId);
  }

  @Get('student/:studentId/compare')
  compare(@Param('studentId', ParseIntPipe) studentId: number) {
    return this.predictionsService.compareActual(studentId);
  }

  @Get('training-runs')
  getTrainingRuns() {
    return this.predictionsService.getTrainingRuns();
  }

  @Get('analytics')
  getAnalytics() {
    return this.predictionsService.getAnalytics();
  }
}
