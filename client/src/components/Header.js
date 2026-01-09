import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiMenu, FiX, FiFilter, FiUser, FiChevronDown, FiLogOut, FiLogIn, FiUserPlus, FiList } from "react-icons/fi";
import Filter from './Filter';
import "../styles/Header.css";

function Header({ searchTerm, setSearchTerm, categories, selectedCategory, setSelectedCategory, selectedYear, setSelectedYear }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const dropdownRef = useRef(null);
  const isActive = (path) => location.pathname === path ? 'active' : '';
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        const isFilterButton = event.target.closest('.filter-toggle-btn');
        if (!isFilterButton) {
          setIsFilterOpen(false);
        }
      }
    };

    if (isFilterOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isFilterOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      setIsMenuOpen(false);
      setIsAccountOpen(false);
      navigate('/');
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

  // Close dropdown when click somewhere outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsAccountOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = (
    <>
      <Link 
        to="/" 
        className={`header__nav-link ${isActive('/')}`} 
        onClick={() => setIsMenuOpen(false)}
      >
        Home
      </Link>
      <Link 
        to="/explore" 
        className={`header__nav-link ${isActive('/explore')}`} 
        onClick={() => {
          setIsMenuOpen(false);
          setSearchTerm('');
        }}
      >
        Explore All
      </Link>
    </>
  );

  return (
    <header className={`header ${isMenuOpen ? 'menu-open' : ''}`}>
      <div className="header__container container">
        <Link to="/" className="header__logo">
          <img 
            src="/logo.png" 
            alt="FilmOcean Logo" 
            className="header__logo-img"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "/logo.png";
              e.target.style.display = 'none';
              e.target.nextElementSibling.style.display = 'block';
            }}
          />
          <span className="header__logo-text">FilmOcean</span>
        </Link>

        <div className="header__search" ref={filterRef}>
          <input
            type="text"
            placeholder="Search all movies..."
            className="search-bar"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button 
            className={`filter-toggle-btn ${isFilterOpen ? 'active' : ''}`} 
            onClick={(e) => {
              e.stopPropagation();
              setIsFilterOpen(!isFilterOpen);
            }}
            aria-label="Filter movies"
            aria-expanded={isFilterOpen}
          >
            <FiFilter />
          </button>
          
          {isFilterOpen && (
            <div className="filter-wrapper">
              <Filter
                categories={categories}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                selectedYear={selectedYear}
                setSelectedYear={setSelectedYear}
                onClose={() => setIsFilterOpen(false)}
              />
            </div>
          )}
        </div>

        <nav className="header__nav--desktop">
          <div className="nav-links">
            {navLinks}
          </div>
          <div className="account-dropdown" ref={dropdownRef}>
            <button 
              className="account-button"
              onClick={() => setIsAccountOpen(!isAccountOpen)}
              aria-expanded={isAccountOpen}
            >
              <FiUser className="account-icon" />
              <span>{user ? 'My Account' : 'Login'}</span>
              <FiChevronDown className={`dropdown-arrow ${isAccountOpen ? 'open' : ''}`} />
            </button>
            
            {isAccountOpen && (
              <div className="dropdown-menu">
                {user ? (
                  <>
                    <Link 
                      to="/profile" 
                      className="dropdown-item"
                      onClick={() => {
                        setIsAccountOpen(false);
                        setIsMenuOpen(false);
                      }}
                    >
                      <FiUser className="dropdown-icon" /> Profile
                    </Link>
                    <Link 
                      to="/watchlist" 
                      className="dropdown-item"
                      onClick={() => {
                        setIsAccountOpen(false);
                        setIsMenuOpen(false);
                      }}
                    >
                      <FiList className="dropdown-icon" /> Watchlist
                    </Link>
                    <button 
                      className="dropdown-item"
                      onClick={handleLogout}
                    >
                      <FiLogOut className="dropdown-icon" /> Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link 
                      to="/login" 
                      className="dropdown-item"
                      onClick={() => {
                        setIsAccountOpen(false);
                        setIsMenuOpen(false);
                      }}
                    >
                      <FiLogIn className="dropdown-icon" /> Login
                    </Link>
                    <Link 
                      to="/signup" 
                      className="dropdown-item"
                      onClick={() => {
                        setIsAccountOpen(false);
                        setIsMenuOpen(false);
                      }}
                    >
                      <FiUserPlus className="dropdown-icon" /> Sign Up
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </nav>

        <div className="header__mobile-controls">
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="header__menu-toggle">
            {isMenuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>

      <nav className="header__nav--mobile" style={{ display: isMenuOpen ? 'flex' : 'none' }}>
        <div className="header__search--mobile">
          <input
            type="text"
            placeholder="Search..."
            className="search-bar"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="filter-toggle-btn" onClick={() => setIsFilterOpen(!isFilterOpen)}>
            <FiFilter />
          </button>
        </div>
        {isFilterOpen && (
          <div className="mobile-filter-wrapper">
            <Filter
              categories={categories}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              selectedYear={selectedYear}
              setSelectedYear={setSelectedYear}
            />
          </div>
        )}
        {navLinks}
        
        {/* Mobile Account Menu */}
        <div className="mobile-account-menu">
          {user ? (
            <>
              <Link 
                to="/profile" 
                className="dropdown-item"
                onClick={() => {
                  setIsMenuOpen(false);
                  setIsAccountOpen(false);
                }}
              >
                <FiUser className="dropdown-icon" /> Profile
              </Link>
              <Link 
                to="/watchlist" 
                className="dropdown-item"
                onClick={() => {
                  setIsMenuOpen(false);
                  setIsAccountOpen(false);
                }}
              >
                <FiList className="dropdown-icon" /> Watchlist
              </Link>
              <button 
                className="dropdown-item"
                onClick={() => {
                  handleLogout();
                  setIsMenuOpen(false);
                }}
              >
                <FiLogOut className="dropdown-icon" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link 
                to="/login" 
                className="dropdown-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <FiLogIn className="dropdown-icon" /> Login
              </Link>
              <Link 
                to="/signup" 
                className="dropdown-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <FiUserPlus className="dropdown-icon" /> Sign Up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Header;
