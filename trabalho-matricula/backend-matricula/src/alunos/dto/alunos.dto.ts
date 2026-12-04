import { PartialType } from '@nestjs/mapped-types';
import { IsEmail, IsInt, IsNotEmpty, IsString } from 'class-validator';

export class CreateAlunoDto {
  @IsString() @IsNotEmpty() nome: string;
  @IsEmail() email: string;
  @IsInt() turmaId: number;
}
export class UpdateAlunoDto extends PartialType(CreateAlunoDto) {}
