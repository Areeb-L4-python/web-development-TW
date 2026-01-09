import React, { useState, useEffect } from "react";
import { doc, getDoc, updateDoc, arrayRemove } from "firebase/firestore";
import { db, auth } from "../firebase";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import "../styles/Watchlist.css";

export default function Watchlist() {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWatchlist = async () => {
      if (!auth.currentUser) {
        setLoading(false);
        return;
      }
      
      try {
        console.log('Fetching watchlist for user:', auth.currentUser.uid);
        const userWatchlistRef = doc(db, 'watchlists', auth.currentUser.uid);
        const watchlistDoc = await getDoc(userWatchlistRef);
        
        if (watchlistDoc.exists()) {
          const data = watchlistDoc.data();
          console.log('Watchlist data:', data);
          const movies = Array.isArray(data.movies) ? data.movies : [];
          
          // Ensure all movies have a consistent ID field
          const normalizedMovies = movies.map(movie => ({
            ...movie,
            id: movie.movieId || movie.id,
            movieId: movie.movieId || movie.id
          }));
          
          // Sort movies by addedAt in descending order (newest first)
          const sortedMovies = [...normalizedMovies].sort((a, b) => {
            const dateA = a.addedAt ? (a.addedAt.toDate ? a.addedAt.toDate().getTime() : new Date(a.addedAt).getTime()) : 0;
            const dateB = b.addedAt ? (b.addedAt.toDate ? b.addedAt.toDate().getTime() : new Date(b.addedAt).getTime()) : 0;
            return dateB - dateA;
          });
          
          console.log('Sorted movies:', sortedMovies);
          setWatchlist(sortedMovies);
        } else {
          console.log('No watchlist found for user');
          setWatchlist([]);
        }
      } catch (error) {
        console.error("Error fetching watchlist:", error);
        toast.error("Failed to load watchlist");
      } finally {
        setLoading(false);
      }
    };

    // Adding auth state listener to refresh when user logs in or out
    const unsubscribe = auth.onAuthStateChanged(() => {
      fetchWatchlist();
    });

    return () => unsubscribe();
  }, []);

  const removeFromWatchlist = async (movieId) => {
    if (!auth.currentUser) return;
    
    try {
      const userWatchlistRef = doc(db, 'watchlists', auth.currentUser.uid);
      const watchlistDoc = await getDoc(userWatchlistRef);
      
      if (watchlistDoc.exists()) {
        const movies = watchlistDoc.data().movies || [];
        const movieToRemove = movies.find(movie => movie.movieId === movieId || movie.id === movieId);
        
        if (movieToRemove) {
          await updateDoc(userWatchlistRef, {
            movies: arrayRemove(movieToRemove)
          });
          
          // Update local state and maintain sort order of watchlist movies in the watchlist page
          setWatchlist(prev => {
            const updated = prev.filter(movie => (movie.movieId !== movieId && movie.id !== movieId));
            return updated.sort((a, b) => {
              const dateA = a.addedAt ? (a.addedAt.toDate ? a.addedAt.toDate().getTime() : new Date(a.addedAt).getTime()) : 0;
              const dateB = b.addedAt ? (b.addedAt.toDate ? b.addedAt.toDate().getTime() : new Date(b.addedAt).getTime()) : 0;
              return dateB - dateA; // Maintain sort order after removal
            });
          });
          toast.success("Removed from watchlist");
        }
      }
    } catch (error) {
      console.error("Error removing from watchlist:", error);
      toast.error("Failed to remove from watchlist");
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading">Loading your watchlist...</div>
      </div>
    );
  }

  return (
    <div className="watchlist-container">
      <h2 class="movie-row__title">My Watchlist</h2>
      {watchlist.length === 0 ? (
        <div className="empty-watchlist">
          <p>Your watchlist is empty.</p>
          <Link to="/" className="browse-movies">Browse Movies</Link>
        </div>
      ) : (
        <div className="watchlist-grid">
          {watchlist.map((movie) => {
            const movieId = movie.movieId || movie.id;
            console.log('Rendering movie:', { movieId, title: movie.title, addedAt: movie.addedAt });
            return (
              <div key={movieId} className="watchlist-item">
                <Link to={`/movie/${movieId}`}>
                  <img 
                    src={
                      movie.poster_path 
                        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                        : movie.poster
                          ? movie.poster
                          : "https://via.placeholder.com/200x300?text=No+Poster"
                    } 
                    alt={movie.title} 
                    className="watchlist-poster"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://via.placeholder.com/200x300?text=No+Poster";
                    }}
                    loading="lazy"
                  />
                  <h3>{movie.title}</h3>
                </Link>
                <div className="movie-rating">
                  <span>⭐ {movie.vote_average?.toFixed(1) || 'N/A'}</span>
                </div>
                <div className="watchlist-actions">
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      removeFromWatchlist(movie.movieId || movie.id);
                    }}
                    className="remove-btn"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
