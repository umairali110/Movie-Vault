"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import api from "@/app/lib/api";
import MovieGrid from "@/app/components/MovieGrid";
import SearchBar from "@/app/components/SearchBar";
import Pagination from "@/app/components/Pagination";

interface SearchState {
  movies: any[];
  page: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
}

const initialState: SearchState = {
  movies: [],
  page: 1,
  totalPages: 1,
  loading: false,
  error: null,
};

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";

  const [state, setState] = useState<SearchState>(initialState);
  const { movies, page, totalPages, loading, error } = state;

  useEffect(() => {
    if (!query) {
      setState((prev) => ({ ...prev, movies: [] }));
      return;
    }

    const controller = new AbortController();
    setState((prev) => ({ ...prev, loading: true }));

    api
      .get(`/movie/search?query=${encodeURIComponent(query)}&page=${page}`, {
        signal: controller.signal,
      })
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
            error: "Search failed. Please try again.",
            loading: false,
          }));
        }
      });

    return () => controller.abort();
  }, [query, page]);

  const handleSearch = (newQuery: string) => {
    setState((prev) => ({ ...prev, page: 1 }));
    router.push(`/search?q=${encodeURIComponent(newQuery)}`);
  };

  const handlePageChange = (newPage: number) => {
    setState((prev) => ({ ...prev, page: newPage }));
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <SearchBar placeholder="Search movies, TV shows..." onSearch={handleSearch} />
        </div>

        {query && <h1 className="text-2xl font-bold mb-8">Results for "{query}"</h1>}

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-[400px] bg-card rounded-lg animate-pulse"></div>
            ))}
          </div>
        ) : error ? (
          <p className="text-red-400">{error}</p>
        ) : !query ? (
          <p className="text-muted">Type something to search.</p>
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