import { db } from '../firebase';
import { doc, setDoc, deleteDoc, getDoc, collection } from 'firebase/firestore';
import { auth } from '../firebase';

// This file doesn't need React import as it doesn't use JSX or React hooks

export const addToWatchlist = async (movie) => {
  if (!auth.currentUser) {
    return { success: false, error: 'Please log in to add to watchlist' };
  }

  try {
    const userWatchlistRef = doc(db, 'watchlists', auth.currentUser.uid);
    const watchlistDoc = await getDoc(userWatchlistRef);
    
    let movies = [];
    if (watchlistDoc.exists()) {
      movies = watchlistDoc.data().movies || [];
    }

    // Check if movie already exists in watchlist
    const movieExists = movies.some(m => m.id === movie.id);
    
    if (!movieExists) {
      // Ensure we have the correct poster URL structure
    const posterPath = movie.poster_path || movie.poster?.replace('https://image.tmdb.org/t/p/w500', '') || '';
    
    movies.push({
        id: movie.id,
        movieId: movie.id, // Make sure we have movieId for navigation
        title: movie.title,
        poster_path: posterPath,
        poster: posterPath ? `https://image.tmdb.org/t/p/w500${posterPath}` : null,
        vote_average: movie.vote_average || 0,
        addedAt: new Date().toISOString()
    });
    }

    await setDoc(userWatchlistRef, { movies }, { merge: true });
    return { success: true };
  } catch (error) {
    console.error('Error adding to watchlist:', error);
    return { success: false, error: error.message };
  }
};

export const removeFromWatchlist = async (movieId) => {
  if (!auth.currentUser) return { success: false, error: 'Not authenticated' };

  try {
    const userWatchlistRef = doc(db, 'watchlists', auth.currentUser.uid);
    const watchlistDoc = await getDoc(userWatchlistRef);
    
    if (watchlistDoc.exists()) {
      let movies = watchlistDoc.data().movies || [];
      movies = movies.filter(movie => movie.id !== movieId);
      
      await setDoc(userWatchlistRef, { movies }, { merge: true });
    }
    
    return { success: true };
  } catch (error) {
    console.error('Error removing from watchlist:', error);
    return { success: false, error: error.message };
  }
};

export const isInWatchlist = async (movieId) => {
  if (!auth.currentUser) return false;

  try {
    const userWatchlistRef = doc(db, 'watchlists', auth.currentUser.uid);
    const watchlistDoc = await getDoc(userWatchlistRef);
    
    if (watchlistDoc.exists()) {
      const movies = watchlistDoc.data().movies || [];
      return movies.some(movie => movie.id === movieId);
    }
    
    return false;
  } catch (error) {
    console.error('Error checking watchlist:', error);
    return false;
  }
};
