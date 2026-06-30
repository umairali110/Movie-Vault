"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/app/lib/api";
import MovieGrid from "@/app/components/MovieGrid";
import SearchBar from "@/app/components/SearchBar";
import GenreFilter from "@/app/components/GenreFilter";
import Pagination from "@/app/components/Pagination";
import { getFavorites } from "@/app/lib/favorite";
import { isAuthenticated } from "@/app/lib/auth";

interface MovieSections {
  trending: any[];
  popular: any[];
  topRated: any[];
  upcoming: any[];
}

interface PageState {
  loading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  selectedGenre: number | null;
}

const initialSections: MovieSections = {
  trending: [],
  popular: [],
  topRated: [],
  upcoming: [],
};

const initialPageState: PageState = {
  loading: true,
  error: null,
  currentPage: 1,
  totalPages: 1,
  selectedGenre: null,
};

export default function Home() {
  const router = useRouter();

  const [sections, setSections] = useState<MovieSections>(initialSections);
  const [genres, setGenres] = useState<{ id: number; name: string }[]>([]);
  const [pageState, setPageState] = useState<PageState>(initialPageState);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());

  const { loading, error, currentPage, totalPages, selectedGenre } = pageState;

  const loadFavorites = useCallback(() => {
    if (!isAuthenticated()) {
      setFavoriteIds(new Set());
      return;
    }
    getFavorites()
      .then((res) => {
        const data = res.data?.data || res.data || [];
        setFavoriteIds(new Set(data.map((f: any) => f.movieId)));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        setPageState((prev) => ({ ...prev, loading: true, error: null }));

        const popularRequest = selectedGenre
          ? api.get(`/movie/genre?id=${selectedGenre}&page=${currentPage}`, { signal: controller.signal })
          : api.get(`/movie/popular?page=${currentPage}`, { signal: controller.signal });

        const [
          trendingResponse,
          popularResponse,
          topRatedResponse,
          upcomingResponse,
          genresResponse,
        ] = await Promise.all([
          api.get("/movie/trending", { signal: controller.signal }),
          popularRequest,
          api.get("/movie/top-rated", { signal: controller.signal }),
          api.get("/movie/upcoming", { signal: controller.signal }),
          api.get("/movie/genres", { signal: controller.signal }),
        ]);

        setSections({
          trending: trendingResponse.data.data.results || [],
          popular: popularResponse.data.data.results || [],
          topRated: topRatedResponse.data.data.results || [],
          upcoming: upcomingResponse.data.data.results || [],
        });
        setGenres(genresResponse.data.data.genres || []);

        setPageState((prev) => ({
          ...prev,
          loading: false,
          totalPages: popularResponse.data.data.total_pages || 1,
        }));
      } catch (err: any) {
        if (err?.name !== "CanceledError" && err?.code !== "ERR_CANCELED") {
          console.error("Error fetching movies:", err);
          setPageState((prev) => ({
            ...prev,
            loading: false,
            error: "Failed to load movies. Please try again later.",
          }));
        }
      }
    };

    fetchData();

    return () => controller.abort();
  }, [currentPage, selectedGenre]);

  const genreMap = useMemo(() => {
    return new Map(genres.map((g) => [g.id, g.name]));
  }, [genres]);

  const handleGenreChange = useCallback((genreId: number | null) => {
    setPageState((prev) => ({ ...prev, selectedGenre: genreId, currentPage: 1 }));
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setPageState((prev) => ({ ...prev, currentPage: page }));
    window.scrollTo(0, 0);
  }, []);

  const handleSearch = useCallback(
    (query: string) => {
      if (query.trim()) {
        router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      }
    },
    [router]
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black to-gray-900">
        <div className="space-y-12 py-12 max-w-7xl mx-auto px-4">
          <div className="h-96 bg-gray-800 rounded-xl animate-pulse"></div>
          <div className="space-y-8">
            {[1, 2].map((section) => (
              <div key={section} className="space-y-4">
                <div className="h-8 bg-gray-800 rounded w-1/3 animate-pulse"></div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="h-[300px] bg-gray-800 rounded-lg animate-pulse"></div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center py-12 text-center bg-gray-900">
        <h1 className="text-3xl font-bold text-red-400 mb-6">Something went wrong</h1>
        <p className="text-lg text-gray-300 mb-8">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const hero = sections.trending[0];

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 text-white">
      <div className="bg-gradient-to-t from-black/50 to-transparent pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 pt-8 gap-4">
            <h1 className="text-4xl font-bold text-primary">MovieVault</h1>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <SearchBar
                placeholder="Search movies, TV shows, people..."
                onSearch={handleSearch}
              />
              <GenreFilter
                genres={genres}
                selectedGenre={selectedGenre}
                onGenreChange={handleGenreChange}
              />
            </div>
          </div>

          {hero && (
            <div className="relative h-[500px] lg:h-[650px] mb-12 rounded-xl overflow-hidden">
              <Image
                src={`https://image.tmdb.org/t/p/original${hero.backdrop_path || hero.poster_path}`}
                alt={hero.title || hero.name || "Featured"}
                fill
                priority
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>

              <div className="relative z-10 flex flex-col h-full justify-end p-6 lg:p-10 max-w-2xl">
                <div className="flex flex-wrap gap-2 mb-4">
                  {hero.genre_ids?.slice(0, 2).map((id: number) => {
                    const name = genreMap.get(id);
                    return (
                      name && (
                        <span key={id} className="bg-primary/20 text-primary px-3 py-1 rounded text-sm font-medium">
                          {name}
                        </span>
                      )
                    );
                  })}
                </div>

                <h1 className="text-3xl lg:text-5xl font-bold mb-4">
                  {hero.title || hero.name || "Unknown Title"}
                </h1>

                <div className="flex items-center space-x-6 text-lg mb-4">
                  <span className="flex items-center space-x-2 text-yellow-400">
                    ⭐ {(hero.vote_average || 0).toFixed(1)}
                  </span>
                  <span className="text-muted">
                    {(hero.release_date || hero.first_air_date || "").slice(0, 4)}
                  </span>
                </div>

                <p className="text-base lg:text-lg text-gray-300 leading-relaxed mb-6 line-clamp-3">
                  {hero.overview || "No description available."}
                </p>

                <div className="flex space-x-4">
                  <Link
                    href={`/movie/${hero.id}`}
                    className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-medium py-3 px-6 rounded-lg transition-colors"
                  >
                    ▶️ Watch Now
                  </Link>
                  <Link
  href="/favourites"
  className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white font-medium py-3 px-6 rounded-lg transition-colors border border-gray-700"
>
  📥 My List
</Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <section className="mb-16">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold">Trending Now</h2>
            <Link href="/movies/trending" className="text-primary hover:text-primary-dark">
              See All →
            </Link>
          </div>
          <MovieGrid
            movies={sections.trending.slice(0, 8)}
            favoriteIds={favoriteIds}
            onFavoriteChange={loadFavorites}
          />
        </section>

        <section className="mb-16">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold">Popular Movies</h2>
            <Link href="/movies/popular" className="text-primary hover:text-primary-dark">
              See All →
            </Link>
          </div>
          <MovieGrid
            movies={sections.popular.slice(0, 8)}
            favoriteIds={favoriteIds}
            onFavoriteChange={loadFavorites}
          />
        </section>

        <section className="mb-16">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold">Top Rated TV Shows</h2>
            <Link href="/movies/top-rated" className="text-primary hover:text-primary-dark">
              See All →
            </Link>
          </div>
          <MovieGrid
            movies={sections.topRated.slice(0, 8)}
            favoriteIds={favoriteIds}
            onFavoriteChange={loadFavorites}
          />
        </section>

        <section className="mb-16">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold">Upcoming Movies</h2>
            <Link href="/movies/upcoming" className="text-primary hover:text-primary-dark">
              See All →
            </Link>
          </div>
          <MovieGrid
            movies={sections.upcoming.slice(0, 8)}
            favoriteIds={favoriteIds}
            onFavoriteChange={loadFavorites}
          />
        </section>

        {totalPages > 1 && (
          <div className="flex justify-center mt-12">
            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
          </div>
        )}
      </div>
    </div>
  );
}