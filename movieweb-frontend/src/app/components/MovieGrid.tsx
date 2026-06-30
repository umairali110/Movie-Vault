"use client";

import { memo } from "react";
import MovieCard from "./MovieCard";
import { Movie } from "../types/movie";

interface MovieGridProps {
  movies: Movie[];
  favoriteIds?: Set<number>;
  onFavoriteChange?: () => void;
}

function MovieGrid({ movies, favoriteIds, onFavoriteChange }: MovieGridProps) {
  if (!movies || movies.length === 0) {
    return (
      <div className="text-center text-foreground text-xl mt-10">
        No Movies Found
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {movies.map((movie) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          isFavorite={favoriteIds?.has(movie.id) || false}
          onFavoriteChange={onFavoriteChange}
        />
      ))}
    </div>
  );
}

export default memo(MovieGrid);