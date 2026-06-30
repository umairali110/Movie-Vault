import {
  IsNumber,
  IsString,
  IsOptional,
} from 'class-validator';

export class CreateFavoriteDto {
  @IsNumber()
  movieId!: number;

  @IsString()
  title!: string;

  @IsString()
  posterPath!: string;

  @IsOptional()
  @IsString()
  backdropPath?: string;

  @IsString()
  overview!: string;

  @IsString()
  releaseDate!: string;

  @IsNumber()
  rating!: number;

  @IsString()
  mediaType!: string;
}