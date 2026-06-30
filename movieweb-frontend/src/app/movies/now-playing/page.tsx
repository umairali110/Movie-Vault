"use client";

import { useEffect, useState } from "react";
import api from "@/app/lib/api";
import MovieGrid from "@/app/components/MovieGrid";

interface NowPlayingState {
  movies: any[];
  loading: boolean;
  error: string | null;
}

const initialState: NowPlayingState = {
  movies: [],
  loading: true,
  error: null,
};

export default function NowPlayingPage() {
  const [state, setState] = useState<NowPlayingState>(initialState);
  const { movies, loading, error } = state;

  useEffect(() => {
    const controller = new AbortController();
    setState((prev) => ({ ...prev, loading: true }));

    api
      .get("/movie/now-playing", { signal: controller.signal })
      .then((res) => {
        setState((prev) => ({
          ...prev,
          movies: res.data.data.results || [],
          error: null,
          loading: false,
        }));
      })
      .catch((err) => {
        if (err?.code !== "ERR_CANCELED") {
          setState((prev) => ({
            ...prev,
            error: "Failed to load now playing movies.",
            loading: false,
          }));
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold mb-8">Now Playing</h1>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-[400px] bg-card rounded-lg animate-pulse"></div>
            ))}
          </div>
        ) : error ? (
          <p className="text-red-400">{error}</p>
        ) : (
          <MovieGrid movies={movies} />
        )}
      </div>
    </div>
  );
}