import React, { useEffect, useState } from "react";

// TBDB API keys
const API_KEY = "2ef671554b6454ec37ea7860bf043189";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p/w500";

export default function allMovies() {
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch popular movies
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const res = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=en-US&page=1`);
        const data = await res.json();
        setMovies(data.results || []);
      } catch (err) {
        console.error("Error fetching movies:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, []);

  // Fetch single movie details
  const getMovieDetails = async (id) => {
    try {
      const res = await fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}&language=en-US`);
      const data = await res.json();
      setSelectedMovie(data);
    } catch (err) {
      console.error("Error fetching movie details:", err);
    }
  };

  if (loading) return <div className="text-center mt-10 text-xl text-gray-300">Loading movies...</div>;

  return (
    <div className="min-h-screen bg-neutral-900 text-white">
      {/* Movies list */}
      {!selectedMovie && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 p-5">
          {movies.map((movie) => (
            <div
              key={movie.id}
              onClick={() => getMovieDetails(movie.id)}
              className="bg-neutral-800 rounded-2xl overflow-hidden cursor-pointer hover:scale-105 transition-transform"
            >
              <img
                src={movie.poster_path ? `${IMG_BASE}${movie.poster_path}` : "https://via.placeholder.com/300x450?text=No+Image"}
                alt={movie.title}
                className="w-full h-[300px] object-cover"
              />
              <div className="p-2 text-center">
                <h3 className="font-semibold text-sm truncate">{movie.title}</h3>
                <p className="text-xs text-gray-400">{movie.release_date?.slice(0, 4)}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Movie Details View */}
      {selectedMovie && (
        <div className="p-5">
          <button
            onClick={() => setSelectedMovie(null)}
            className="bg-red-600 px-4 py-2 rounded-lg mb-5 hover:bg-red-700"
          >
            ← Back
          </button>
          <div className="flex flex-col md:flex-row gap-5">
            <img
              src={selectedMovie.poster_path ? `${IMG_BASE}${selectedMovie.poster_path}` : "https://via.placeholder.com/400x600?text=No+Image"}
              alt={selectedMovie.title}
              className="w-full md:w-[300px] rounded-2xl"
            />
            <div>
              <h2 className="text-3xl font-bold mb-2">{selectedMovie.title}</h2>
              <p className="text-gray-400 mb-4">{selectedMovie.tagline}</p>
              <p className="mb-3">{selectedMovie.overview}</p>
              <ul className="text-sm text-gray-400 space-y-1">
                <li><b>Release Date:</b> {selectedMovie.release_date}</li>
                <li><b>Runtime:</b> {selectedMovie.runtime} min</li>
                <li><b>Rating:</b> ⭐ {selectedMovie.vote_average} / 10 ({selectedMovie.vote_count} votes)</li>
                <li><b>Genres:</b> {selectedMovie.genres?.map(g => g.name).join(", ")}</li>
                <li><b>Status:</b> {selectedMovie.status}</li>
                {selectedMovie.homepage && (
                  <li>
                    <b>Website:</b>{" "}
                    <a href={selectedMovie.homepage} target="_blank" rel="noreferrer" className="text-blue-400 underline">
                      {selectedMovie.homepage}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
