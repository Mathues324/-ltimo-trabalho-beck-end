import { PartialType } from '@nestjs/mapped-types';
import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateDisciplinaDto {
  @IsString() @IsNotEmpty() nome: string;
  @IsInt() @Min(1) cargaHoraria: number;
  @IsOptional() @IsInt() @Min(1) vagas?: number;
}
export class UpdateDisciplinaDto extends PartialType(CreateDisciplinaDto) {}
