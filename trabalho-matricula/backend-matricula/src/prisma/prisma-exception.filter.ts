import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { Response } from 'express';
import { Prisma } from '../generated/prisma/client';

// Converte erros do Prisma em respostas HTTP coerentes (409 / 404 / 500)
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(e: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const erros: Record<string, [number, string]> = {
      P2002: [409, 'Já existe um registro com esse valor único'],
      P2025: [404, 'Registro não encontrado'],
      P2003: [409, 'Operação bloqueada: existem registros relacionados'],
    };
    const [statusCode, message] = erros[e.code] ?? [500, 'Erro interno no banco de dados'];
    res.status(statusCode).json({ statusCode, message });
  }
}
