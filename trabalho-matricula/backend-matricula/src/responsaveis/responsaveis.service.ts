import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateResponsavelDto, UpdateResponsavelDto } from './dto/responsaveis.dto';

@Injectable()
export class ResponsaveisService {
  constructor(private prisma: PrismaService) {}

  // REGRA DE NEGÓCIO (1:1): o aluno precisa existir e não pode ter dois responsáveis
  async create(dto: CreateResponsavelDto) {
    const aluno = await this.prisma.aluno.findUnique({ where: { id: dto.alunoId } });
    if (!aluno) throw new BadRequestException('Aluno informado não existe');

    const existente = await this.prisma.responsavel.findUnique({ where: { alunoId: dto.alunoId } });
    if (existente) throw new ConflictException('Este aluno já possui um responsável cadastrado');

    return this.prisma.responsavel.create({ data: dto });
  }

  findAll() {
    return this.prisma.responsavel.findMany({ include: { aluno: true }, orderBy: { nome: 'asc' } });
  }

  async findOne(id: number) {
    const responsavel = await this.prisma.responsavel.findUnique({
      where: { id },
      include: { aluno: true },
    });
    if (!responsavel) throw new NotFoundException(`Responsável ${id} não encontrado`);
    return responsavel;
  }

  async update(id: number, dto: UpdateResponsavelDto) {
    await this.findOne(id);
    return this.prisma.responsavel.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.responsavel.delete({ where: { id } });
  }
}
