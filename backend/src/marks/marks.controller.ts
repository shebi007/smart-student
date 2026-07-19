import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { MarksService } from './marks.service';
import {
  CreateMarkDto,
  UpdateMarkDto,
  BatchMarkEntryDto,
} from './dto/mark.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('marks')
@UseGuards(JwtAuthGuard)
export class MarksController {
  constructor(private marksService: MarksService) {}

  @Post()
  create(
    @Body() dto: CreateMarkDto,
    @CurrentUser() user: { id: number },
  ) {
    return this.marksService.create(dto, user.id);
  }

  @Post('batch')
  batchEntry(
    @Body() dto: BatchMarkEntryDto,
    @CurrentUser() user: { id: number },
  ) {
    return this.marksService.batchEntry(dto, user.id);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMarkDto,
    @CurrentUser() user: { id: number },
  ) {
    return this.marksService.update(id, dto, user.id);
  }

  @Get('student/:studentId')
  findByStudent(@Param('studentId', ParseIntPipe) studentId: number) {
    return this.marksService.findByStudent(studentId);
  }

  @Get(':id/audit')
  getAudit(@Param('id', ParseIntPipe) id: number) {
    return this.marksService.getAuditTrail(id);
  }
}
