import { IsInt, IsNotEmpty } from 'class-validator';

export class AckAssignmentDto {
  @IsInt({ message: 'Ödev ID sayı olmalıdır' })
  @IsNotEmpty({ message: 'Ödev ID zorunludur' })
  assignmentId: number;
}
