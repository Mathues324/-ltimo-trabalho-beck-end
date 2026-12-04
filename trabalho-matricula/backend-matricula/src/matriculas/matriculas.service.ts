import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMatriculaDto, UpdateMatriculaDto } from './dto/matriculas.dto';

@Injectable()
export class MatriculasService {
  constructor(private prisma: PrismaService) {}

  // REGRAS DE NEGÓCIO: aluno e disciplina existem, sem matrícula duplicada, sem estourar vagas
  async create(dto: CreateMatriculaDto) {
    const aluno = await this.prisma.aluno.findUnique({ where: { id: dto.alunoId } });
    if (!aluno) throw new BadRequestException('Aluno informado não existe');

    const disciplina = await this.prisma.disciplina.findUnique({ where: { id: dto.disciplinaId } });
    if (!disciplina) throw new BadRequestException('Disciplina informada não existe');

    const duplicada = await this.prisma.matricula.findUnique({
      where: { alunoId_disciplinaId: { alunoId: dto.alunoId, disciplinaId: dto.disciplinaId } },
    });
    if (duplicada) throw new ConflictException('Aluno já matriculado nesta disciplina');

    const ocupadas = await this.prisma.matricula.count({ where: { disciplinaId: dto.disciplinaId } });
    if (ocupadas >= disciplina.vagas) throw new ConflictException('Disciplina sem vagas disponíveis');

    return this.prisma.matricula.create({ data: dto });
  }

  findAll() {
    return this.prisma.matricula.findMany({
      include: { aluno: true, disciplina: true },
      orderBy: { data: 'desc' },
    });
  }

  async findOne(id: number) {
    const matricula = await this.prisma.matricula.findUnique({
      where: { id },
      include: { aluno: true, disciplina: true },
    });
    if (!matricula) throw new NotFoundException(`Matrícula ${id} não encontrada`);
    return matricula;
  }

  async update(id: number, dto: UpdateMatriculaDto) {
    await this.findOne(id);
    return this.prisma.matricula.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.matricula.delete({ where: { id } });
  }
}
