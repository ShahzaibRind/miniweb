import { IsMongoId, IsNotEmpty, IsString, Matches, MaxLength, MinLength } from "class-validator";

export class CreateSiteDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    @Matches(/^[a-z0-9-]+\.zz$/i, {
    message: 'Address must be a valid .zz address',
  })
  address: string;
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(50000)
  html: string;

  @IsMongoId()
  author: string;
}