import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { RelatoriosService } from './relatorios.service';

@Controller('relatorios')
export class RelatoriosController {
  constructor(private relatorios: RelatoriosService) {}

  @Get('matriculas-detalhadas')
  matriculas() { return this.relatorios.matriculasDetalhadas(); }

  @Get('boletim/:alunoId')
  boletim(@Param('alunoId', ParseIntPipe) alunoId: number) { return this.relatorios.boletim(alunoId); }
}
