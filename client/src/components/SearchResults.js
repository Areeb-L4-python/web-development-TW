import React from 'react';
import { FiX } from 'react-icons/fi';
import MovieCard from './MovieCard';
import '../styles/SearchResults.css';

export default function SearchResults({ results, isOpen, handleClose }) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="search-results-overlay">
      <button className="close-btn" onClick={handleClose}><FiX /></button>
      <div className="search-results-content container">
        {results.length > 0 ? (
          <div className="search-results-grid">
            {results.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        ) : (
          <p className="no-results">No movies found.</p>
        )}
      </div>
    </div>
  );
}
