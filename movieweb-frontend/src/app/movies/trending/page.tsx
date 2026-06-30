"use client";

import { useEffect, useState } from "react";
import api from "@/app/lib/api";
import MovieGrid from "@/app/components/MovieGrid";
import Pagination from "@/app/components/Pagination";

interface TrendingState {
  movies: any[];
  page: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
}

const initialState: TrendingState = {
  movies: [],
  page: 1,
  totalPages: 1,
  loading: true,
  error: null,
};

export default function TrendingPage() {
  const [state, setState] = useState<TrendingState>(initialState);
  const { movies, page, totalPages, loading, error } = state;

  useEffect(() => {
    const controller = new AbortController();
    setState((prev) => ({ ...prev, loading: true }));

    api
      .get(`/movie/trending?page=${page}`, { signal: controller.signal })
      .then((res) => {
        setState((prev) => ({
          ...prev,
          movies: res.data.data.results || [],
          totalPages: res.data.data.total_pages || 1,
          error: null,
          loading: false,
        }));
      })
      .catch((err) => {
        if (err?.code !== "ERR_CANCELED") {
          setState((prev) => ({
            ...prev,
            error: "Failed to load trending movies.",
            loading: false,
          }));
        }
      });

    return () => controller.abort();
  }, [page]);

  const handlePageChange = (newPage: number) => {
    setState((prev) => ({ ...prev, page: newPage }));
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold mb-8">Trending Now</h1>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-[400px] bg-card rounded-lg animate-pulse"></div>
            ))}
          </div>
        ) : error ? (
          <p className="text-red-400">{error}</p>
        ) : (
          <>
            <MovieGrid movies={movies} />
            {totalPages > 1 && (
              <div className="flex justify-center mt-12">
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={handlePageChange} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}