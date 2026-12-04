import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDisciplinaDto, UpdateDisciplinaDto } from './dto/disciplinas.dto';

@Injectable()
export class DisciplinasService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateDisciplinaDto) {
    return this.prisma.disciplina.create({ data: dto });
  }

  findAll() {
    return this.prisma.disciplina.findMany({
      include: { _count: { select: { matriculas: true } } },
      orderBy: { nome: 'asc' },
    });
  }

  async findOne(id: number) {
    const disciplina = await this.prisma.disciplina.findUnique({
      where: { id },
      include: { matriculas: { include: { aluno: true } } },
    });
    if (!disciplina) throw new NotFoundException(`Disciplina ${id} não encontrada`);
    return disciplina;
  }

  async update(id: number, dto: UpdateDisciplinaDto) {
    await this.findOne(id);
    // REGRA DE NEGÓCIO: não dá para reduzir as vagas abaixo do número de alunos já matriculados
    if (dto.vagas !== undefined) {
      const ocupadas = await this.prisma.matricula.count({ where: { disciplinaId: id } });
      if (dto.vagas < ocupadas) {
        throw new BadRequestException(`A disciplina já tem ${ocupadas} matrículas; as vagas não podem ser menores que isso`);
      }
    }
    return this.prisma.disciplina.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.disciplina.delete({ where: { id } });
  }
}
