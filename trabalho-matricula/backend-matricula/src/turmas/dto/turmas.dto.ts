import { PartialType } from '@nestjs/mapped-types';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateTurmaDto {
  @IsString() @IsNotEmpty() nome: string;
  @IsInt() @Min(1) ano: number;
}
export class UpdateTurmaDto extends PartialType(CreateTurmaDto) {}
