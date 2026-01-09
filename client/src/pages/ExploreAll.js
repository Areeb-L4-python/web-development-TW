import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import MovieCard from '../components/MovieCard';
import SearchResults from '../components/SearchResults';
import '../styles/ExploreAll.css';

const ExploreAll = ({
  isFiltering,
  filteredResults,
  searchTerm,
  setSearchTerm,
  categories,
  selectedCategory,
  setSelectedCategory,
  selectedYear,
  setSelectedYear
}) => {
  console.log('ExploreAll component rendered');
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalPages, setTotalPages] = useState(0);

  const fetchMovies = useCallback(async () => {
    if (!hasMore || isLoading) return;
    
    console.log(`Fetching movies, page: ${page}`);
    setIsLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/movies/explore?page=${page}`);
      console.log('API Response:', response.data);
      
      const { results, total_pages } = response.data;
      const newMovies = results || [];
      
      console.log(`Received ${newMovies.length} new movies`);
      
      setMovies(prev => [...prev, ...newMovies]);
      setTotalPages(total_pages);
      
      if (page < total_pages) {
        setPage(prevPage => prevPage + 1);
      } else {
        setHasMore(false);
        console.log('No more pages to load');
      }
    } catch (error) {
      console.error('Error fetching movies:', error);
      setError(error.message || 'Failed to load movies');
    } finally {
      setIsLoading(false);
    }
  }, [page, hasMore, isLoading]);

  useEffect(() => {
    fetchMovies();
  }, []);

  useEffect(() => {
    let isThrottled = false;
    const throttleDelay = 200;

    const handleScroll = () => {
      if (isThrottled) return;
      
      isThrottled = true;
      
      setTimeout(() => {
        const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
        
        if (scrollTop + clientHeight >= scrollHeight - 500 && !isLoading && hasMore) {
          fetchMovies();
        }
        
        isThrottled = false;
      }, throttleDelay);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [fetchMovies, isLoading, hasMore]);

  if (error) {
    return (
      <div className="explore-all">
        <div className="error-message">
          <h3>Unstable internet connection</h3>
          <p>Error loading movies: {error}</p>
          <button onClick={() => window.location.reload()}>Try Again</button>
        </div>
      </div>
    );
  }

  const handleCloseSearch = () => {
    setSearchTerm('');
  };

  return (
    <div className="explore-page">
      <div className="container">
        {isFiltering ? (
          <SearchResults 
            results={filteredResults} 
            isOpen={isFiltering} 
            handleClose={handleCloseSearch} 
          />
        ) : (
          <>
            <h1 className="section-title">Explore All Movies</h1>
            {movies.length === 0 && !isLoading ? (
              <div className="no-movies">No movies found. Try refreshing the page.</div>
            ) : (
              <div className="movies-grid">
                {movies.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
            )}
            {isLoading && (
              <div className="loading-spinner">
                <div className="spinner"></div>
                <p>Loading more movies...</p>
              </div>
            )}
            {!isLoading && !hasMore && movies.length > 0 && (
              <div className="end-message">
                You've reached the end of the list
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ExploreAll;