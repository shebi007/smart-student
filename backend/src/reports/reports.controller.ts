import { Controller, Get, Query, UseGuards, Res } from '@nestjs/common';
import { Response } from 'express';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('attendance/csv')
  async attendanceCsv(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Res() res: Response,
  ) {
    const csv = await this.reportsService.attendanceCsv(startDate, endDate);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=attendance-report.csv',
    );
    res.send(csv);
  }

  @Get('attendance/pdf')
  attendancePdf(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.reportsService.attendancePdfData(startDate, endDate);
  }

  @Get('grades')
  gradesReport() {
    return this.reportsService.gradesReport();
  }

  @Get('predictions/csv')
  async predictionsCsv(
    @Query('riskLevel') riskLevel: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Res() res: Response,
  ) {
    const csv = await this.reportsService.predictionsCsv({
      riskLevel,
      startDate,
      endDate,
    });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=predictions-report.csv',
    );
    res.send(csv);
  }
}
