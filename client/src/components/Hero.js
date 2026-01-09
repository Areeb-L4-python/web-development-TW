import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { addToWatchlist, removeFromWatchlist, isInWatchlist } from "../services/watchlistService";
import { auth } from "../firebase";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../styles/Hero.css";

function Hero({ movie }) {
  const [isInWatchlistState, setIsInWatchlistState] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const checkWatchlistStatus = async () => {
      if (movie && auth.currentUser) {
        const status = await isInWatchlist(movie.id);
        setIsInWatchlistState(status);
      }
    };
    
    checkWatchlistStatus();
  }, [movie]);

  if (!movie) {
    return (
      <div className="hero hero--loading">
        <p className="hero__loading-text">Loading movie...</p>
      </div>
    );
  }

  const handleWatchlistToggle = async () => {
    if (!auth.currentUser) {
      toast.error('Please log in to add movies to your watchlist');
      return;
    }

    setIsLoading(true);
    try {
      if (isInWatchlistState) {
        await removeFromWatchlist(movie.id);
        setIsInWatchlistState(false);
        toast.success('Removed from watchlist');
      } else {
        await addToWatchlist(movie);
        setIsInWatchlistState(true);
        toast.success('Added to watchlist');
      }
    } catch (error) {
      console.error('Error updating watchlist:', error);
      toast.error('Failed to update watchlist');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="hero"
      style={{
        backgroundImage: `url(https://image.tmdb.org/t/p/original${movie.backdrop_path})`,
      }}
    >
      <div className="hero__gradient-overlay"></div>
      <div className="hero__content container">
        <h1 className="hero__title">{movie.title}</h1>
        <p className="hero__overview">{movie.overview}</p>
        <div className="hero__actions">
          <Link to={`/movie/${movie.id}`} className="hero__cta-button">
            Explore Now
          </Link>
          <button 
            className={`hero__watchlist-button ${isInWatchlistState ? 'active' : ''}`}
            onClick={handleWatchlistToggle}
            disabled={isLoading}
            aria-label={isInWatchlistState ? 'Remove from watchlist' : 'Add to watchlist'}
          >
            {isInWatchlistState ? (
              <FaHeart className="heart-icon filled" />
            ) : (
              <FaRegHeart className="heart-icon" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Hero;
