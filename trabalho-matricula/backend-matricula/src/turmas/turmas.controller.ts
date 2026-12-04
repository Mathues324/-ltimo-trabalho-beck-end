import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { TurmasService } from './turmas.service';
import { CreateTurmaDto, UpdateTurmaDto } from './dto/turmas.dto';

@Controller('turmas')
export class TurmasController {
  constructor(private readonly service: TurmasService) {}

  @Post() create(@Body() dto: CreateTurmaDto) { return this.service.create(dto); }
  @Get() findAll() { return this.service.findAll(); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTurmaDto) { return this.service.update(id, dto); }
  @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) { return this.service.remove(id); }
}
