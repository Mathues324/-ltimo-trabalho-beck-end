import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { AlunosService } from './alunos.service';
import { CreateAlunoDto, UpdateAlunoDto } from './dto/alunos.dto';

@Controller('alunos')
export class AlunosController {
  constructor(private readonly service: AlunosService) {}

  @Post() create(@Body() dto: CreateAlunoDto) { return this.service.create(dto); }
  @Get() findAll() { return this.service.findAll(); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAlunoDto) { return this.service.update(id, dto); }
  @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) { return this.service.remove(id); }
}
