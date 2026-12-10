import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
export class CreatePersonDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(2)
    @MaxLength(40)
    name: string;
}