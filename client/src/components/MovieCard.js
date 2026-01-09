import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import "../styles/MovieCard.css";
import { auth } from "../firebase";
import { db } from "../firebase";
import { collection, addDoc, doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";

export default function MovieCard({ movie }) {
  const poster = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : "https://via.placeholder.com/500x750?text=No+Image";

  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [loading, setLoading] = useState(false);

  // Check if movie is in watchlist or not
  useEffect(() => {
    const checkWatchlistStatus = async () => {
      const user = auth.currentUser;
      if (!user || !movie?.id) return;

      try {
        const userWatchlistRef = doc(db, "watchlists", user.uid);
        const userDoc = await getDoc(userWatchlistRef);
        
        if (userDoc.exists()) {
          const watchlistData = userDoc.data();
          const exists = (watchlistData.movies || []).some(m => m.movieId === movie.id);
          setIsInWatchlist(exists);
        }
      } catch (error) {
        console.error("Error checking watchlist status:", error);
      }
    };

    checkWatchlistStatus();
  }, [movie?.id]);

  const toggleWatchlist = async () => {
    const user = auth.currentUser;

    if (!user) {
      toast.error("Please log in to add movies to your watchlist!", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark",
        style: {
          background: '#e50914',
          color: '#fff',
          fontFamily: '"Netflix Sans", "Helvetica Neue", Helvetica, Arial, sans-serif',
          fontSize: '0.9rem',
          borderRadius: '4px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
        }
      });
      return;
    }

    if (!movie) return;

    setLoading(true);
    try {
      const userWatchlistRef = doc(db, "watchlists", user.uid);
      const movieData = {
        movieId: movie.id,
        title: movie.title || 'Unknown Title',
        poster: movie.poster_path 
          ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
          : null,
        addedAt: new Date().toISOString()
      };

      const userDoc = await getDoc(userWatchlistRef);
      
      if (isInWatchlist) {
        // Remove from watchlist
        if (userDoc.exists()) {
          const watchlistData = userDoc.data();
          const updatedMovies = (watchlistData.movies || []).filter(m => m.movieId !== movie.id);
          await setDoc(userWatchlistRef, { movies: updatedMovies }, { merge: true });
          setIsInWatchlist(false);
          toast.success("Removed from watchlist", {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            theme: "dark"
          });
        }
      } else {
        // Add to watchlist to firebase
        if (userDoc.exists()) {
          await updateDoc(userWatchlistRef, {
            movies: arrayUnion(movieData)
          });
        } else {
          await setDoc(userWatchlistRef, {
            userId: user.uid,
            movies: [movieData]
          });
        }
        
        setIsInWatchlist(true);
        toast.success("Added to watchlist!", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "dark"
        });
      }
    } catch (error) {
      console.error("Error updating watchlist:", error);
      toast.error("Failed to update watchlist. Please try again.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="movie-card">
      <Link to={`/movie/${movie.id}`} className="movie-card__link">
        <img src={poster} alt={movie.title} className="movie-card__poster" />
        <div className="movie-card__overlay">
          <h3 className="movie-card__title">{movie.title}</h3>
          <p className="movie-card__year">
            {movie.release_date?.split("-")[0]}
          </p>
        </div>
      </Link>

      <div className="movie-card__actions">
        <button
          className={`movie-card__action-btn wishlist-btn ${isInWatchlist ? 'in-watchlist' : ''}`}
          title={isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
          onClick={toggleWatchlist}
          disabled={loading}
        >
          {isInWatchlist ? <FaHeart className="heart-icon" /> : <FaRegHeart className="heart-icon" />}
        </button>
        {/* <button className="movie-card__action-btn">Comment</button>
        <button className="movie-card__action-btn">Rate</button> */}
      </div>
    </div>
  );
}
