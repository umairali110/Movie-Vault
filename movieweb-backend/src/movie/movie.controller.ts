import { Controller, Get, Param, Query } from '@nestjs/common';
import { MovieService } from './movie.service';

@Controller('movie')
export class MovieController {
  constructor(private readonly movieService: MovieService) {}

  // --- Fixed-path routes must come BEFORE the ':id' wildcard route below ---

  @Get('trending')
  getTrending(@Query('page') page = 1) {
    return this.movieService.getTrending(Number(page));
  }

  @Get('popular')
  popular(@Query('page') page = 1) {
    return this.movieService.getPopular(Number(page));
  }

  @Get('top-rated')
  topRated(@Query('page') page = 1) {
    return this.movieService.getTopRated(Number(page));
  }

  @Get('upcoming')
  upcoming(@Query('page') page = 1) {
    return this.movieService.getUpcoming(Number(page));
  }

  @Get('now-playing')
  nowPlaying(@Query('page') page = 1) {
    return this.movieService.getNowPlaying(Number(page));
  }

  @Get('search')
  search(@Query('query') query: string, @Query('page') page = 1) {
    return this.movieService.searchMovie(query, Number(page));
  }

  @Get('genres')
  getGenres() {
    return this.movieService.getGenres();
  }

  @Get('genre')
  getByGenre(@Query('id') id: number, @Query('page') page = 1) {
    return this.movieService.getMovieByGenre(Number(id), Number(page));
  }

  @Get(':id')
  getMovieDetails(@Param('id') id: string) {
    return this.movieService.getMovieDetails(Number(id));
  }
}