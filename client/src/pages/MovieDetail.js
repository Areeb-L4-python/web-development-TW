import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { auth, db } from "../firebase";
import { doc, setDoc, getDoc, deleteDoc, collection, addDoc, query, orderBy, onSnapshot } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { toast } from "react-toastify";
import { formatDistanceToNow } from 'date-fns';
import { FaHeart, FaRegHeart, FaUser, FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";
import "../styles/MovieDetail.css";

function MovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [watchlistLoading, setWatchlistLoading] = useState(false);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState([]);
  const [commentLoading, setCommentLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [userRating, setUserRating] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [isRatingLoading, setIsRatingLoading] = useState(false);
  const [showUserRating, setShowUserRating] = useState(false);
  const [latestMovies, setLatestMovies] = useState([]);
  const [isLoadingLatest, setIsLoadingLatest] = useState(true);
  const navigate = useNavigate();

  // Loading movie details on page
  useEffect(() => {
    const fetchMovie = async () => {
      try {
        setLoading(true);

        const response = await fetch(`http://localhost:5000/api/movies/movie/${id}`);

        if (!response.ok) {
          throw new Error("Network response was not ok");
        }

        const data = await response.json();
        setMovie(data);

      } catch (err) {
        setError("Unstable Internet! Failed to fetch movie details.");
        console.error(err);

      } finally {
        setLoading(false);
      }
    };


    fetchMovie();
  }, [id]);

  // Fetch latest movies in sidebar of movie detail page
  useEffect(() => {
    const fetchLatestMovies = async () => {
      try {
        setIsLoadingLatest(true);
        const response = await axios.get(
          `http://localhost:5000/api/movies/movie/now_playing`
        );
        setLatestMovies(response.data.results.slice(0, 5));
      } catch (error) {
        console.error('Error fetching latest movies:', error);
      } finally {
        setIsLoadingLatest(false);
      }
    };

    fetchLatestMovies();
  }, []);

  // Set up auth state and ratings listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      console.log('Auth state changed:', user);
      if (user && id) {
        // Load user's rating for this movie
        getDoc(doc(db, 'movies', id, 'ratings', user.uid)).then((doc) => {
          if (doc.exists()) {
            setUserRating(doc.data().rating);
          }
        });
      }
    });

    // Load average rating on page
    if (id) {
      const q = query(collection(db, 'movies', id, 'ratings'));
      const unsubscribeRatings = onSnapshot(q, (snapshot) => {
        const ratings = [];
        snapshot.forEach((doc) => {
          ratings.push(doc.data().rating);
        });

        const avg = ratings.length > 0
          ? Math.round(ratings.reduce((a, b) => a + b, 0) / ratings.length)
          : 0;
        setAverageRating(avg);
      });

      return () => {
        unsubscribe();
        unsubscribeRatings();
      };
    }

    return () => unsubscribe();
  }, [id]);

  // Fetch and listen for comments
  useEffect(() => {
    if (!id) return;

    const commentsRef = collection(db, 'movies', id, 'comments');
    const q = query(commentsRef, orderBy('timestamp', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const commentsList = [];
      snapshot.forEach((doc) => {
        commentsList.push({ id: doc.id, ...doc.data() });
      });
      setComments(commentsList);
    });

    return () => unsubscribe();
  }, [id]);

  const handleRating = async (rating) => {
    if (!currentUser) {
      toast.error('Please log in to rate this movie');
      navigate('/login', { state: { from: `/movie/${id}` } });
      return;
    }

    try {
      setIsRatingLoading(true);
      await setDoc(doc(db, 'movies', id, 'ratings', currentUser.uid), {
        rating: rating,
        userId: currentUser.uid,
        timestamp: new Date(),
        userName: currentUser.displayName || currentUser.email?.split('@')[0] || 'User'
      });
      setUserRating(rating);
      setShowUserRating(false);
      toast.success('Rating submitted!');
    } catch (error) {
      console.error('Error submitting rating:', error);
      toast.error('Failed to submit rating');
    } finally {
      setIsRatingLoading(false);
    }
  };

  const renderStars = (rating, clickable = false, size = 24) => {
    return (
      <div className="rating-stars" style={{ display: 'flex', gap: '4px' }}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => {
          const filled = star <= rating;
          return (
            <span
              key={star}
              onClick={clickable ? () => handleRating(star) : null}
              style={{
                cursor: clickable ? 'pointer' : 'default',
                color: filled ? '#ffc107' : '#e4e5e9',
                fontSize: `${size}px`,
                transition: 'all 0.2s',
                ...(clickable && !isRatingLoading && { ':hover': { transform: 'scale(1.2)' } }),
                opacity: isRatingLoading ? 0.7 : 1
              }}
            >
              {filled ? <FaStar /> : <FaRegStar />}
            </span>
          );
        })}
      </div>
    );
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();

    // Double check auth state
    const user = auth.currentUser;
    if (!user) {
      toast.error('Please log in to comment');
      navigate('/login', { state: { from: `/movie/${id}` } });
      return;
    }

    if (!comment.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }

    // Use displayName or first part of email
    try {
      setCommentLoading(true);
      const commentData = {
        text: comment.trim(),
        userId: user.uid,
        userEmail: user.email,
        userName: user.displayName || user.email.split('@')[0],
        timestamp: new Date(),
      };
      console.log('Adding comment:', commentData);

      await addDoc(collection(db, 'movies', id, 'comments'), commentData);
      setComment('');
      toast.success('Comment added successfully');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    } finally {
      setCommentLoading(false);
    }
  };

  const checkWatchlistStatus = async () => {
    if (auth.currentUser && id) {
      try {
        const userDoc = await getDoc(doc(db, "watchlists", auth.currentUser.uid));
        if (userDoc.exists()) {
          const watchlistData = userDoc.data();
          const isMovieInWatchlist = (watchlistData.movies || []).some(m => m.movieId.toString() === id.toString());
          setIsInWatchlist(isMovieInWatchlist);
        } else {
          setIsInWatchlist(false);
        }
      } catch (error) {
        console.error("Error checking watchlist status:", error);
      }
    }
  };

  useEffect(() => {
    checkWatchlistStatus();
  }, [auth.currentUser, id, movie]);

  const toggleWatchlist = async () => {
    if (!auth.currentUser) {
      toast.info("Please log in to add movies to your watchlist!");
      navigate('/login');
      return;
    }

    // Make sure movie data is loaded or not
    if (!movie) return;

    setWatchlistLoading(true);
    try {
      const userWatchlistRef = doc(db, "watchlists", auth.currentUser.uid);
      const userDoc = await getDoc(userWatchlistRef);

      if (isInWatchlist) {
        // Remove from watchlist
        if (userDoc.exists()) {
          const watchlistData = userDoc.data();
          const updatedMovies = (watchlistData.movies || []).filter(m => m.movieId !== id);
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
        // Add to watchlist
        const movieData = {
          movieId: id,
          title: movie.title || 'Unknown Title',
          poster: movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : null,
          addedAt: new Date().toISOString()
        };

        if (userDoc.exists()) {
          const watchlistData = userDoc.data();
          // Check if movie is already in watchlist
          const movieExists = (watchlistData.movies || []).some(m => m.movieId === id);
          if (!movieExists) {
            const updatedMovies = [...(watchlistData.movies || []), movieData];
            await setDoc(userWatchlistRef, { movies: updatedMovies }, { merge: true });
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
        } else {
          // Create new watchlist with this movie
          await setDoc(userWatchlistRef, {
            userId: auth.currentUser.uid,
            movies: [movieData]
          });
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
      setWatchlistLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  if (error) {
    return <div className="error-container">{error}</div>;
  }

  if (!movie) {
    return null;
  }

  const backdropUrl = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
    : "";

  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : "https://via.placeholder.com/500x750?text=No+Image";

  return (
    <div className="movie-detail-page">
      <div
        className="movie-detail__backdrop"
        style={{ backgroundImage: `url(${backdropUrl})` }}
      >
        <div className="movie-detail__backdrop-overlay"></div>
      </div>
      <div className="movie-detail__content container">
        <div className="movie-detail__poster">
          <img src={posterUrl} alt={movie.title} />
        </div>
        <div className="movie-detail__info">
          <h1 className="movie-detail__title">{movie?.title || movie?.name || movie?.original_name}</h1>

          {/* Rating Section */}
          <div className="rating-section" style={{ margin: '1.5rem 0' }}>
            {!showUserRating ? (
              <div className="rating-display">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <div>
                    <h3 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>Average Rating:</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      {renderStars(averageRating, false, 28)}
                      <span style={{ fontSize: '1.2rem', fontWeight: 600, color: '#333' }}>
                        {averageRating > 0 ? `${averageRating}/10` : 'Not rated yet'}
                      </span>
                    </div>
                    <p style={{ margin: '0.5rem 0 0', fontSize: '0.9rem', color: '#666' }}>
                      {averageRating > 0
                        ? `Based on ${comments.length} ${comments.length === 1 ? 'rating' : 'ratings'}`
                        : 'Be the first to rate!'}
                    </p>
                  </div>
                  {currentUser && (
                    <div style={{ marginLeft: 'auto' }}>
                      <button
                        onClick={() => setShowUserRating(true)}
                        className="rate-now-button"
                        style={{
                          background: '#e50914',
                          color: 'white',
                          border: 'none',
                          padding: '0.5rem 1rem',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontWeight: 500,
                          transition: 'all 0.2s',
                          ':hover': {
                            background: '#f40612',
                            transform: 'translateY(-1px)'
                          }
                        }}
                      >
                        {userRating > 0 ? 'Update Rating' : 'Rate Now'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="user-rating-input">
                <h3 style={{ margin: '0 0 1rem 0', color: '#333' }}>
                  {userRating > 0 ? 'Update Your Rating' : 'Rate This Movie'}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <div>
                    {renderStars(userRating, true, 32)}
                    <p style={{ margin: '0.5rem 0 0', fontSize: '0.9rem', color: '#666' }}>
                      {userRating > 0
                        ? `Your rating: ${userRating}/10`
                        : 'Click on a star to rate'}
                    </p>
                  </div>
                  <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => setShowUserRating(false)}
                      style={{
                        background: 'transparent',
                        border: '1px solid #ccc',
                        padding: '0.5rem 1rem',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        ':hover': {
                          background: '#f5f5f5'
                        }
                      }}
                    >
                      Cancel
                    </button>
                    {userRating > 0 && (
                      <button
                        onClick={() => setShowUserRating(false)}
                        style={{
                          background: '#e50914',
                          color: 'white',
                          border: 'none',
                          padding: '0.5rem 1rem',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontWeight: 500,
                          transition: 'all 0.2s',
                          ':hover': {
                            background: '#f40612',
                            transform: 'translateY(-1px)'
                          }
                        }}
                      >
                        Done
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="movie-detail__meta">
            <span>{movie.release_date?.split("-")[0]}</span>
            <span>•</span>
            <span>{movie.vote_average?.toFixed(1)} ★</span>
          </div>
          <p className="movie-detail__overview">{movie.overview}</p>
          <div className="movie-detail__watchlist">
            <button
              onClick={toggleWatchlist}
              disabled={watchlistLoading}
              className={`watchlist-btn ${isInWatchlist ? 'in-watchlist' : ''}`}
              title={isInWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
            >
              {isInWatchlist ? (
                <>
                  <FaHeart className="watchlist-icon" />
                  <span>In Watchlist</span>
                </>
              ) : (
                <>
                  <FaRegHeart className="watchlist-icon" />
                  <span>Add to Watchlist</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="two-column-layout">
        {/* Left Column for Comments */}
        <div className="comments-column">
          <div className="movie-detail__comments">
            <h3>Comments ({comments.length})</h3>
            <form className="comment-form" onSubmit={handleCommentSubmit}>
              <textarea
                className="comment-input"
                placeholder="Add a comment..."
                rows="1"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                disabled={!currentUser || commentLoading}
              ></textarea>
              <button
                type="submit"
                className="comment-submit-btn"
                disabled={!comment.trim() || commentLoading}
              >
                {commentLoading ? 'Posting...' : 'Post Comment'}
              </button>
            </form>

            {!currentUser && (
              <p className="login-prompt">
                Please <span className="login-link" onClick={() => navigate('/login')}>log in</span> to leave a comment.
              </p>
            )}

            <div className="comments-section">
              {comments.length > 0 ? (
                <div className="comments-list">
                  {comments.map((comment) => {
                    const userInitial = (comment.userName?.[0] || comment.userEmail?.[0] || 'U').toUpperCase();
                    const timeAgo = formatDistanceToNow(comment.timestamp?.toDate() || new Date(), { addSuffix: true });

                    return (
                      <div key={comment.id} className="comment-card">
                        <div className="comment-avatar">
                          <div className="avatar-circle">
                            {userInitial}
                          </div>
                        </div>
                        <div className="comment-main">
                          <div className="comment-header">
                            <h4 className="comment-username">{comment.userName || comment.userEmail?.split('@')[0]}</h4>
                            <span className="comment-time">{timeAgo}</span>
                          </div>
                          <div className="comment-body">
                            <p className="comment-text">{comment.text}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="no-comments">No comments yet. Be the first to comment!</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column for Latest Movies */}
        <div className="latest-movies-column">
          <h2>Latest Movies</h2>
          <div className="latest-movies-list">
            {isLoadingLatest ? (
              <div className="loading-text">Loading latest movies...</div>
            ) : latestMovies.length > 0 ? (
              <div className="movies-grid">
                {latestMovies.map((movie) => (
                  <div
                    key={movie.id}
                    className="movie-item"
                    onClick={() => {
                      navigate(`/movie/${movie.id}`);
                      window.scrollTo(0, 0);
                    }}
                  >
                    <img
                      src={movie.poster_path
                        ? `https://image.tmdb.org/t/p/w200${movie.poster_path}`
                        : 'https://via.placeholder.com/200x300?text=No+Poster'
                      }
                      alt={movie.title}
                      className="movie-poster"
                    />
                    <div className="movie-info">
                      <h4 className="movie-title">{movie.title}</h4>
                      <div className="movie-rating">
                        <span className="rating-star">★</span>
                        <span>{movie.vote_average?.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No latest movies available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MovieDetail;
