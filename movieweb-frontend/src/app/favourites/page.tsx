"use client";

import { useEffect, useState } from "react";
import MovieGrid from "@/app/components/MovieGrid";
import { getFavorites } from "@/app/lib/favorite";
import { isAuthenticated } from "@/app/lib/auth";
import { useRouter } from "next/navigation";

export default function FavoritesPage() {
  const router = useRouter();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login");
      return;
    }

    getFavorites()
      .then((res) => {
        const data = res.data.data || res.data;
        const mapped = (data || []).map((f: any) => ({
          id: f.movieId,
          title: f.title,
          poster_path: f.posterPath,
          backdrop_path: f.backdropPath,
          overview: f.overview,
          release_date: f.releaseDate,
          vote_average: f.rating,
          media_type: f.mediaType,
        }));
        setFavorites(mapped);
      })
      .catch(() => setError("Failed to load favorites"))
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold mb-8">My Favorites</h1>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-[400px] bg-gray-800 rounded-lg animate-pulse"></div>
            ))}
          </div>
        ) : error ? (
          <p className="text-red-400">{error}</p>
        ) : (
          <MovieGrid movies={favorites} />
        )}
      </div>
    </div>
  );
}