import React from "react";
import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import axios from 'axios';
import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import MovieDetail from "./pages/MovieDetail";
import Watchlist from "./pages/Watchlist";
import ExploreAll from "./pages/ExploreAll";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import Header from "./components/Header";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import "./styles/App.css";

function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [allMovies, setAllMovies] = useState([]);
  const [latest, setLatest] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [top, setTop] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [filteredResults, setFilteredResults] = useState([]);
  const [isFiltering, setIsFiltering] = useState(false);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [latestRes, upcomingRes, topRes, categoriesRes] = await Promise.all([
          axios.get("http://localhost:5000/api/movies/latest"),
          axios.get("http://localhost:5000/api/movies/upcoming"),
          axios.get("http://localhost:5000/api/movies/top"),
          axios.get("http://localhost:5000/api/movies/categories"),
        ]);

        setLatest(latestRes.data);
        setUpcoming(upcomingRes.data);
        setTop(topRes.data);
        setCategories(categoriesRes.data);

        const all = [...latestRes.data, ...upcomingRes.data, ...topRes.data];
        const uniqueMovies = all.filter((movie, index, self) => index === self.findIndex((m) => m.id === movie.id));
        setAllMovies(uniqueMovies);
      } catch (error) {
        console.error("Failed to fetch initial data:", error);
      }
    };
    fetchAllData();
  }, []);

  useEffect(() => {
    const isFiltering = searchTerm || selectedCategory || selectedYear;
    setIsFiltering(isFiltering);

    if (isFiltering) {
      let results = allMovies;

      if (searchTerm) {
        results = results.filter(movie => movie.title.toLowerCase().includes(searchTerm.toLowerCase()));
      }
      if (selectedCategory) {
        results = results.filter(movie => movie.genre_ids.includes(parseInt(selectedCategory)));
      }
      if (selectedYear) {
        results = results.filter(movie => movie.release_date && movie.release_date.startsWith(selectedYear));
      }
      setFilteredResults(results);
    } else {
      setFilteredResults([]);
    }
  }, [searchTerm, selectedCategory, selectedYear, allMovies]);

  return (
    <Router>
      <div className="app">
        <Header
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          selectedYear={selectedYear}
          setSelectedYear={setSelectedYear}
        />
        <main className="app__main">
          <Routes>
            <Route path="/" element={<Home isFiltering={isFiltering} filteredResults={filteredResults} latest={latest} upcoming={upcoming} top={top} setSearchTerm={setSearchTerm} />} />
            <Route 
              path="/explore" 
              element={
                <ExploreAll 
                  isFiltering={isFiltering} 
                  filteredResults={filteredResults} 
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  categories={categories}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  selectedYear={selectedYear}
                  setSelectedYear={setSelectedYear}
                />
              } 
            />
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/movie/:id" element={<MovieDetail />} />
            <Route
              path="/watchlist"
              element={
                <ProtectedRoute>
                  <Watchlist />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
      <ToastContainer 
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </Router>
  );
}

export default App;
