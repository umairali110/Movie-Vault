"use client";

import { memo, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Movie } from "../types/movie";
import { addFavorite, removeFavorite } from "../lib/favorite";
import { isAuthenticated } from "../lib/auth";

interface MovieCardProps {
  movie: Movie & {
    media_type?: string;
    first_air_date?: string;
    name?: string;
  };
  isFavorite?: boolean;
  onFavoriteChange?: () => void;
}

const IMAGE_URL = "https://image.tmdb.org/t/p/w500";

function extractErrorMessage(err: any): string {
  const data = err?.response?.data;
  if (!data) return err?.message || "Something went wrong";
  const inner = data.data ?? data;
  if (typeof inner?.message === "string") return inner.message;
  if (Array.isArray(inner?.message)) return inner.message.join(", ");
  if (typeof inner === "string") return inner;
  return JSON.stringify(inner);
}

function MovieCard({ movie, isFavorite = false, onFavoriteChange }: MovieCardProps) {
  const [favorite, setFavorite] = useState(isFavorite);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFavorite(isFavorite);
  }, [isFavorite]);

  const isMovie = movie.media_type === "movie" || !movie.media_type;
  const title = isMovie ? movie.title : movie.name;
  const releaseDate = isMovie ? movie.release_date : movie.first_air_date;
  const year = releaseDate ? new Date(releaseDate).getFullYear() : "Unknown";

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated()) {
      alert("Please login to add favorites");
      return;
    }

    setLoading(true);
    try {
      if (favorite) {
        await removeFavorite(movie.id);
        setFavorite(false);
      } else {
        await addFavorite({
          movieId: movie.id,
          title: title || "Unknown",
          posterPath: movie.poster_path || "",
          backdropPath: movie.backdrop_path || "",
          overview: movie.overview || "No description available.",
          releaseDate: releaseDate || "Unknown",
          rating: movie.vote_average || 0,
          mediaType: isMovie ? "movie" : "tv",
        });
        setFavorite(true);
      }
      onFavoriteChange?.();
    } catch (err: any) {
      console.error("FAVORITE ERROR:", err.response?.data || err);
      alert(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Link href={`/movie/${movie.id}`} className="group relative overflow-hidden block rounded-lg bg-card/40">
      <div className="relative h-[400px] w-full">
        <Image
          src={movie.poster_path ? `${IMAGE_URL}${movie.poster_path}` : "/placeholder-image.jpg"}
          alt={title || "Poster"}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <button
          onClick={handleFavoriteClick}
          disabled={loading}
          className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 backdrop-blur-sm hover:bg-black/80 transition-colors disabled:opacity-50"
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
        >
          <Heart className={`h-5 w-5 transition-colors ${favorite ? "fill-red-500 text-red-500" : "text-white"}`} />
        </button>

        <button
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/50 backdrop-blur-sm"
          aria-label={`Play ${title}`}
        >
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 5l6 6-6 6V5z" />
          </svg>
        </button>

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none"></div>

        <div className="absolute top-3 left-3 flex items-center space-x-2">
          <span
            className={`px-2 py-1 text-xs font-medium rounded-full ${
              isMovie ? "bg-primary/20 text-primary" : "bg-accent-blue/20 text-accent-blue"
            }`}
          >
            {isMovie ? "MOVIE" : "TV SHOW"}
          </span>

          {movie.vote_average > 0 && (
            <span className="px-2 py-1 text-xs font-medium bg-primary/20 text-primary rounded-full">
              ⭐ {movie.vote_average.toFixed(1)}
            </span>
          )}
        </div>
      </div>

      <div className="px-4 pb-4 pt-3">
        <h3 className="text-lg font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors duration-200">
          {title}
        </h3>

        <p className="mt-2 text-sm text-muted line-clamp-3">
          {movie.overview || "No description available."}
        </p>

        <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
          <span>{year}</span>
          <span className="bg-card px-2 py-0.5 rounded text-xs">{isMovie ? "Film" : "Series"}</span>
        </div>
      </div>
    </Link>
  );
}

export default memo(MovieCard);