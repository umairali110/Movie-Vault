import api from "./api";

export const getFavorites = () => api.get("/favorite");

export const addFavorite = (movie: {
  movieId: number;
  title: string;
  posterPath: string;
  backdropPath?: string;
  overview: string;
  releaseDate: string;
  rating: number;
  mediaType: string;
}) => api.post("/favorite", movie);

export const removeFavorite = (movieId: number) =>
  api.delete(`/favorite/${movieId}`);