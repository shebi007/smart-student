import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import {
  RecordAttendanceDto,
  BatchAttendanceDto,
  CorrectAttendanceDto,
  AttendanceQueryDto,
} from './dto/attendance.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('attendance')
@UseGuards(JwtAuthGuard)
export class AttendanceController {
  constructor(private attendanceService: AttendanceService) {}

  @Post()
  record(@Body() dto: RecordAttendanceDto) {
    return this.attendanceService.record(dto);
  }

  @Post('batch')
  batchRecord(@Body() dto: BatchAttendanceDto) {
    return this.attendanceService.batchRecord(dto);
  }

  @Put(':id/correct')
  correct(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CorrectAttendanceDto,
    @CurrentUser() user: { id: number },
  ) {
    return this.attendanceService.correct(id, dto, user.id);
  }

  @Get()
  findAll(@Query() query: AttendanceQueryDto) {
    return this.attendanceService.findAll(query);
  }

  @Get('student/:studentId/summary')
  getSummary(@Param('studentId', ParseIntPipe) studentId: number) {
    return this.attendanceService.getSummary(studentId);
  }

  @Get('student/:studentId/weekly')
  getWeekly(@Param('studentId', ParseIntPipe) studentId: number) {
    return this.attendanceService.getWeeklySummary(studentId);
  }

  @Get('student/:studentId/monthly')
  getMonthly(@Param('studentId', ParseIntPipe) studentId: number) {
    return this.attendanceService.getMonthlySummary(studentId);
  }
}
