import { IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class CreateMatriculaDto {
  @IsInt() alunoId: number;
  @IsInt() disciplinaId: number;
  @IsOptional() @IsNumber() @Min(0) @Max(10) nota?: number;
}
// Depois de matriculado, só a nota pode mudar
export class UpdateMatriculaDto {
  @IsOptional() @IsNumber() @Min(0) @Max(10) nota?: number;
}
