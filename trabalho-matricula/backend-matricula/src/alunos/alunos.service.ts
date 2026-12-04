import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAlunoDto, UpdateAlunoDto } from './dto/alunos.dto';

@Injectable()
export class AlunosService {
  constructor(private prisma: PrismaService) {}

  private async validarTurma(turmaId: number) {
    const turma = await this.prisma.turma.findUnique({ where: { id: turmaId } });
    if (!turma) throw new BadRequestException('Turma informada não existe');
  }

  async create(dto: CreateAlunoDto) {
    await this.validarTurma(dto.turmaId);
    return this.prisma.aluno.create({ data: dto });
  }

  findAll() {
    return this.prisma.aluno.findMany({ include: { turma: true }, orderBy: { nome: 'asc' } });
  }

  async findOne(id: number) {
    const aluno = await this.prisma.aluno.findUnique({
      where: { id },
      include: { turma: true, responsavel: true, matriculas: { include: { disciplina: true } } },
    });
    if (!aluno) throw new NotFoundException(`Aluno ${id} não encontrado`);
    return aluno;
  }

  async update(id: number, dto: UpdateAlunoDto) {
    await this.findOne(id);
    if (dto.turmaId !== undefined) await this.validarTurma(dto.turmaId);
    return this.prisma.aluno.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.aluno.delete({ where: { id } });
  }
}
