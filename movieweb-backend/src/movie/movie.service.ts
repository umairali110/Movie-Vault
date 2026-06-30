import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class MovieService {
  private apiKey: string;

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('TMDB_API_KEY')!;
  }

  async getTrending(page = 1) {
    const res = await axios.get(
      `https://api.themoviedb.org/3/trending/all/day?language=en-US&page=${page}&api_key=${this.apiKey}`,
    );
    return res.data;
  }

  async getPopular(page = 1) {
    const res = await axios.get(
      `https://api.themoviedb.org/3/movie/popular?language=en-US&page=${page}&api_key=${this.apiKey}`,
    );
    return res.data;
  }

  async getTopRated(page = 1) {
    const res = await axios.get(
      `https://api.themoviedb.org/3/tv/top_rated?language=en-US&page=${page}&api_key=${this.apiKey}`,
    );
    return res.data;
  }

  async getUpcoming(page = 1) {
    const res = await axios.get(
      `https://api.themoviedb.org/3/movie/upcoming?language=en-US&page=${page}&api_key=${this.apiKey}`,
    );
    return res.data;
  }

  async getNowPlaying(page = 1) {
    const res = await axios.get(
      `https://api.themoviedb.org/3/movie/now_playing?language=en-US&page=${page}&api_key=${this.apiKey}`,
    );
    return res.data;
  }

  async searchMovie(query: string, page = 1) {
    const res = await axios.get(
      `https://api.themoviedb.org/3/search/movie?include_adult=false&language=en-US&query=${encodeURIComponent(
        query,
      )}&page=${page}&api_key=${this.apiKey}`,
    );
    return res.data;
  }

  async getGenres() {
    const res = await axios.get(
      `https://api.themoviedb.org/3/genre/movie/list?language=en&api_key=${this.apiKey}`,
    );
    return res.data;
  }

  async getMovieByGenre(id: number, page = 1) {
    const res = await axios.get(
      `https://api.themoviedb.org/3/discover/movie?api_key=${this.apiKey}&with_genres=${id}&page=${page}`,
    );
    return res.data;
  }

  async getMovieDetails(id: number) {
    const res = await axios.get(
      `https://api.themoviedb.org/3/movie/${id}?append_to_response=videos,credits,similar&language=en-US&api_key=${this.apiKey}`,
    );
    return res.data;
  }
}