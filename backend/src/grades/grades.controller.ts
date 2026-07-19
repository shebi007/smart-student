import {
  Controller,
  Get,
  Put,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { GradesService } from './grades.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums';
import { IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class GradingThresholdDto {
  grade: string;
  minPercentage: number;
}

class UpdateGradingDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GradingThresholdDto)
  thresholds: GradingThresholdDto[];
}

@Controller('grades')
@UseGuards(JwtAuthGuard)
export class GradesController {
  constructor(private gradesService: GradesService) {}

  @Get('config')
  getConfig() {
    return this.gradesService.getGradingConfig();
  }

  @Put('config')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMINISTRATOR)
  updateConfig(@Body() dto: UpdateGradingDto) {
    return this.gradesService.updateGradingConfig(dto.thresholds);
  }

  @Get('student/:studentId')
  getStudentGrade(@Param('studentId', ParseIntPipe) studentId: number) {
    return this.gradesService.getGradeForStudent(studentId);
  }
}
