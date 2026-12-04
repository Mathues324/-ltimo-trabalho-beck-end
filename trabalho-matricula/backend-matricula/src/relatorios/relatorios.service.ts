import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RelatoriosService {
  constructor(private prisma: PrismaService) {}

  // matrículas + aluno + turma + responsável + disciplina (5 tabelas em uma consulta)
  matriculasDetalhadas() {
    return this.prisma.matricula.findMany({
      include: {
        aluno: { include: { turma: true, responsavel: true } },
        disciplina: true,
      },
      orderBy: { data: 'desc' },
    });
  }

  // boletim do aluno: turma, disciplinas, notas e média
  async boletim(alunoId: number) {
    const aluno = await this.prisma.aluno.findUnique({
      where: { id: alunoId },
      include: { turma: true, responsavel: true, matriculas: { include: { disciplina: true } } },
    });
    if (!aluno) throw new NotFoundException(`Aluno ${alunoId} não encontrado`);

    const notas = aluno.matriculas.map((m) => m.nota).filter((n): n is number => n !== null);
    const media = notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : null;
    return {
      aluno: { id: aluno.id, nome: aluno.nome, email: aluno.email },
      turma: aluno.turma,
      responsavel: aluno.responsavel,
      disciplinas: aluno.matriculas.map((m) => ({
        disciplina: m.disciplina.nome,
        cargaHoraria: m.disciplina.cargaHoraria,
        nota: m.nota,
      })),
      media,
    };
  }
}
