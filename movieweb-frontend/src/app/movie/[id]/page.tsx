"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import api from "@/app/lib/api";
import { addFavorite, removeFavorite, getFavorites } from "@/app/lib/favorite";
import { isAuthenticated } from "@/app/lib/auth";

export default function MovieDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [movie, setMovie] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTrailer, setShowTrailer] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favBusy, setFavBusy] = useState(false);

  useEffect(() => {
    api
      .get(`/movie/${id}`)
      .then((res) => setMovie(res.data.data))
      .catch(() => setError("Failed to load movie."))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated()) return;
    getFavorites()
      .then((res) => {
        const data = res.data?.data || res.data || [];
        setIsFavorite(data.some((f: any) => f.movieId === Number(id)));
      })
      .catch(() => {});
  }, [id]);

  const toggleFavorite = async () => {
    if (!isAuthenticated()) {
      router.push("/login");
      return;
    }
    if (!movie || favBusy) return;
    setFavBusy(true);
    try {
      if (isFavorite) {
        await removeFavorite(movie.id);
        setIsFavorite(false);
      } else {
        await addFavorite({
          movieId: movie.id,
          title: movie.title,
          posterPath: movie.poster_path,
          backdropPath: movie.backdrop_path,
          overview: movie.overview,
          releaseDate: movie.release_date,
          rating: movie.vote_average,
          mediaType: "movie",
        });
        setIsFavorite(true);
      }
    } catch (err) {
      console.error("Favorite toggle failed:", err);
    } finally {
      setFavBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        {error || "Movie not found."}
      </div>
    );
  }

  const trailer = movie.videos?.results?.find((v: any) => v.type === "Trailer" && v.site === "YouTube");

  const backdropUrl = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
    : movie.poster_path
    ? `https://image.tmdb.org/t/p/original${movie.poster_path}`
    : null;

  const posterUrl = movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : null;

  const similar = movie.similar?.results?.slice(0, 10) || [];
  const rating = movie.vote_average ?? 0;
  const ratingColor =
    rating >= 7
      ? "text-green-400 border-green-400"
      : rating >= 5
      ? "text-yellow-400 border-yellow-400"
      : "text-red-400 border-red-400";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="relative h-[420px] lg:h-[600px] w-full overflow-hidden">
        {backdropUrl ? (
          <Image src={backdropUrl} alt={movie.title} fill priority className="object-cover" />
        ) : (
          <div className="absolute inset-0 bg-gray-800" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent" />
      </div>

      <div className="max-w-6xl mx-auto px-6 -mt-44 lg:-mt-64 relative z-10 flex flex-col lg:flex-row gap-10">
        <div className="flex-shrink-0 w-48 lg:w-72 mx-auto lg:mx-0">
          <div className="relative w-full aspect-[2/3] rounded-2xl overflow-hidden bg-gray-800 shadow-2xl shadow-black/60 ring-1 ring-white/10">
            {posterUrl ? (
              <Image src={posterUrl} alt={movie.title} fill className="object-cover" />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500 text-sm px-4 text-center">
                No poster available
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 pt-4 lg:pt-12">
          <h1 className="text-3xl lg:text-5xl font-extrabold tracking-tight mb-3 text-white drop-shadow-lg">{movie.title}</h1>

          {movie.tagline && <p className="text-gray-400 italic mb-5">{movie.tagline}</p>}

          <div className="flex flex-wrap items-center gap-5 mb-5">
            <div className={`flex items-center justify-center h-14 w-14 rounded-full border-2 ${ratingColor} font-bold text-lg bg-black/40`}>
              {rating.toFixed(1)}
            </div>
            <div className="flex flex-col text-sm text-gray-400">
              <span>{movie.release_date?.slice(0, 4) || "—"}</span>
              {movie.runtime ? <span>{movie.runtime} min</span> : null}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {movie.genres?.map((g: any) => (
              <span
                key={g.id}
                className="bg-white/5 border border-white/10 text-gray-200 px-3 py-1 rounded-full text-xs font-medium tracking-wide uppercase"
              >
                {g.name}
              </span>
            ))}
          </div>

          <p className="text-gray-300 leading-relaxed mb-8 max-w-2xl text-[15px]">
            {movie.overview || "No description available."}
          </p>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => trailer && setShowTrailer(true)}
              disabled={!trailer}
              className="flex items-center gap-2 bg-primary hover:bg-primary-dark disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold py-3 px-8 rounded-lg shadow-lg shadow-primary/20 transition-all hover:scale-[1.03] disabled:hover:scale-100"
            >
              <span className="text-lg">▶</span> {trailer ? "Play Trailer" : "No Trailer Available"}
            </button>

            <button
              onClick={toggleFavorite}
              disabled={favBusy}
              className={`flex items-center gap-2 font-semibold py-3 px-6 rounded-lg border transition-all hover:scale-[1.03] ${
                isFavorite ? "bg-primary/20 border-primary text-primary" : "bg-white/5 hover:bg-white/10 border-white/15 text-white"
              }`}
            >
              {isFavorite ? "♥ In My List" : "♡ Add to My List"}
            </button>
          </div>
        </div>
      </div>

      {movie.credits?.cast?.length > 0 && (
        <div className="max-w-6xl mx-auto px-6 mt-16">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-6 w-1.5 bg-primary rounded-full" />
            <h2 className="text-2xl font-bold text-white">Cast</h2>
          </div>
          <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-thin">
            {movie.credits.cast.slice(0, 12).map((actor: any) => (
              <div key={actor.id} className="flex-shrink-0 w-28 text-center group">
                <div className="relative w-28 h-28 rounded-full overflow-hidden bg-gray-800 mb-3 ring-2 ring-white/10 group-hover:ring-primary transition-all shadow-lg">
                  {actor.profile_path ? (
                    <Image
                      src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`}
                      alt={actor.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500 text-xs">No photo</div>
                  )}
                </div>
                <p className="text-sm font-semibold truncate text-white">{actor.name}</p>
                <p className="text-xs text-gray-500 truncate">{actor.character}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {similar.length > 0 && (
        <div className="max-w-6xl mx-auto px-6 mt-16 pb-24">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-6 w-1.5 bg-primary rounded-full" />
            <h2 className="text-2xl font-bold text-white">More Like This</h2>
          </div>
          <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-thin">
            {similar.map((m: any) => (
              <Link key={m.id} href={`/movie/${m.id}`} className="flex-shrink-0 w-40 group">
                <div className="relative w-40 aspect-[2/3] rounded-xl overflow-hidden bg-gray-800 ring-1 ring-white/10 group-hover:ring-primary shadow-lg shadow-black/40 transition-all group-hover:scale-105">
                  {m.poster_path ? (
                    <Image
                      src={`https://image.tmdb.org/t/p/w342${m.poster_path}`}
                      alt={m.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500 text-xs text-center px-2">
                      No image
                    </div>
                  )}
                  {m.vote_average ? (
                    <span className="absolute top-2 right-2 bg-black/70 text-yellow-400 text-xs font-semibold px-2 py-0.5 rounded-full">
                      ⭐ {m.vote_average.toFixed(1)}
                    </span>
                  ) : null}
                </div>
                <p className="text-sm mt-2 font-medium truncate text-white group-hover:text-primary transition-colors">
                  {m.title}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {showTrailer && trailer && (
        <div
          className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowTrailer(false)}
        >
          <div className="w-full max-w-4xl aspect-video relative" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowTrailer(false)}
              className="absolute -top-10 right-0 text-white text-3xl hover:text-primary transition-colors"
              aria-label="Close trailer"
            >
              ✕
            </button>
            <iframe
              className="w-full h-full rounded-lg shadow-2xl"
              src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1`}
              title="Trailer"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </div>
  );
}