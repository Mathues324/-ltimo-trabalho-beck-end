import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTurmaDto, UpdateTurmaDto } from './dto/turmas.dto';

@Injectable()
export class TurmasService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateTurmaDto) {
    return this.prisma.turma.create({ data: dto });
  }

  findAll() {
    return this.prisma.turma.findMany({
      include: { _count: { select: { alunos: true } } },
      orderBy: { nome: 'asc' },
    });
  }

  async findOne(id: number) {
    const turma = await this.prisma.turma.findUnique({
      where: { id },
      include: { alunos: true },
    });
    if (!turma) throw new NotFoundException(`Turma ${id} não encontrada`);
    return turma;
  }

  async update(id: number, dto: UpdateTurmaDto) {
    await this.findOne(id);
    return this.prisma.turma.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.turma.delete({ where: { id } }); // 409 se ainda tiver alunos
  }
}
