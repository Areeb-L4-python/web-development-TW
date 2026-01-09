import express from "express";
import axios from "axios";
const router = express.Router();

// TBDB API keys
const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = "2ef671554b6454ec37ea7860bf043189";

// Fetch popular movies
router.get("/explore", async (req, res) => {
  try {
    const { page = 1 } = req.query;

    const response = await axios.get(`${TMDB_BASE_URL}/movie/popular`, {
      params: {
        api_key: API_KEY,
        language: "en-US",
        page: page
      },
    });

    res.json({
      page: parseInt(page),
      total_pages: response.data.total_pages,
      total_results: response.data.total_results,
      results: response.data.results,
      next_page: page < response.data.total_pages ? parseInt(page) + 1 : null
    });
  } catch (error) {
    console.error("Error fetching movies:", error.message);
    res.status(500).json({ 
      error: "Failed to fetch movies",
      details: error.message 
    });
  }
});

// Fetch latest movies
router.get("/latest", async (req, res) => {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/movie/now_playing`, {
      params: { api_key: API_KEY, language: "en-US", page: 1 },
    });
    res.json(response.data.results);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch latest movies" });
  }
});

// Categories of movies
router.get("/categories", async (req, res) => {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/genre/movie/list`, {
      params: { api_key: API_KEY, language: "en-US" },
    });
    res.json(response.data.genres); // Return just the list of genres
  } catch (error) {
    console.error("Error fetching categories:", error.message);
    res.status(500).json({ error: "Failed to fetch movie categories" });
  }
});

// Fetch single movie details using movie id
router.get("/movie/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/movie/${id}`, {
      params: { api_key: API_KEY, language: "en-US" },
    });
    res.json(response.data);
  } catch (error) {
    console.error("Error fetching movie details:", error.message);
    res.status(500).json({ error: "Failed to fetch movie details" });
  }
});

// Fetch upcoming movies
router.get("/upcoming", async (req, res) => {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/movie/upcoming`, {
      params: { api_key: API_KEY, language: "en-US", page: 1 },
    });
    res.json(response.data.results);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch upcoming movies" });
  }
});

// Fetch top rated movies
router.get("/top", async (req, res) => {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/movie/top_rated`, {
      params: { api_key: API_KEY, language: "en-US", page: 1 },
    });
    res.json(response.data.results);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch top-rated movies" });
  }
});

// Search by movie name
router.get("/search", async (req, res) => {
  const { query } = req.query;
  if (!query) return res.status(400).json({ error: "Missing search query" });

  try {
    const response = await axios.get(`${TMDB_BASE_URL}/search/movie`, {
      params: { api_key: API_KEY, language: "en-US", query, page: 1 },
    });
    res.json(response.data.results);
  } catch (error) {
    res.status(500).json({ error: "Failed to search movies" });
  }
});

export default router;
