import React from "react";
import MovieCard from "./MovieCard";

import "../styles/MovieRow.css";

export default function MovieRow({ title, movies }) {
  if (!Array.isArray(movies) || movies.length === 0) return null;

  return (
    <section className="movie-row">
      <h2 className="movie-row__title">{title}</h2>
      <div className="movie-row__items">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </section>
  );
}
