import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsInt, IsNotEmpty, IsString } from 'class-validator';

export class CreateResponsavelDto {
  @IsString() @IsNotEmpty() nome: string;
  @IsString() @IsNotEmpty() telefone: string;
  @IsString() @IsNotEmpty() parentesco: string;
  @IsInt() alunoId: number;
}
// O responsável pertence a um aluno desde a criação: só os dados dele podem mudar
export class UpdateResponsavelDto extends PartialType(OmitType(CreateResponsavelDto, ['alunoId'] as const)) {}
