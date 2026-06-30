"use client";

import { ChevronDown } from "lucide-react";

interface GenreFilterProps {
  genres: { id: number; name: string }[];
  selectedGenre: number | null;
  onGenreChange: (genreId: number | null) => void;
  className?: string;
}

export default function GenreFilter({
  genres,
  selectedGenre,
  onGenreChange,
  className = "",
}: GenreFilterProps) {
  const handleGenreChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const genreId = parseInt(e.target.value);
    onGenreChange(isNaN(genreId) ? null : genreId);
  };

  return (
    <div className={`relative w-full max-w-xs ${className}`}>
      <label htmlFor="genre-select" className="mb-2 block text-sm font-medium text-muted">
        Genre
      </label>
      <div className="relative">
        <select
          id="genre-select"
          value={selectedGenre ?? ""}
          onChange={handleGenreChange}
          className="w-full pl-10 pr-4 py-3 rounded-lg bg-card border border-border/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all appearance-none"
        >
          <option value="">All Genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
      </div>
    </div>
  );
}