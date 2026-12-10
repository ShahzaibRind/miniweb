import { IsBoolean, IsIn, IsMongoId, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from "class-validator";

export class CreateVisitDto  {
    @IsMongoId()
    person: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    @Matches(/^[a-z0-9-]+\.zz$/i, { 
    message: 'Address must be a valid .zz address',
    })
    address: string;

    @IsIn(['typed', 'link', 'history', 'search', 'forward', 'back'])
    navigationType: string;

    @IsOptional()
  @IsBoolean()
  found?: boolean;
}