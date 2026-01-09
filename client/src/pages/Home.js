import React, { useState, useEffect } from 'react';
import Hero from '../components/Hero';
import MovieRow from '../components/MovieRow';
import SearchResults from '../components/SearchResults';
import "../styles/Home.css";

export default function Home({ isFiltering, filteredResults, latest, upcoming, top, setSearchTerm }) {
    const [heroMovie, setHeroMovie] = useState(null);

    useEffect(() => {
        if (latest.length > 0) {
            const randomIndex = Math.floor(Math.random() * latest.length);
            setHeroMovie(latest[randomIndex]);
            const intervalId = setInterval(() => {
                const newRandomIndex = Math.floor(Math.random() * latest.length);
                setHeroMovie(latest[newRandomIndex]);
            }, 7000);
            return () => clearInterval(intervalId);
        }
    }, [latest]);

    const handleClose = () => {
        setSearchTerm("");
    };

    return (
        <div className="home-page">
            {isFiltering ? (
                <SearchResults results={filteredResults} isOpen={isFiltering} handleClose={handleClose} />
            ) : (
                <>
                    <Hero movie={heroMovie} />
                    <div className="home-page__content container">
                        <MovieRow title="Latest Releases" movies={latest} />
                        <MovieRow title="Upcoming Movies" movies={upcoming} />
                        <MovieRow title="Top Rated" movies={top} />
                    </div>
                </>
            )}
        </div>
    );
}
