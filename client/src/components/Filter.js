import React from 'react';
import { FiX } from 'react-icons/fi';
import '../styles/Filter.css';

const Filter = ({ 
  categories, 
  selectedCategory, 
  setSelectedCategory, 
  selectedYear, 
  setSelectedYear, 
  onClose 
}) => {
  const years = Array.from({ length: 50 }, (_, i) => new Date().getFullYear() - i);

  return (
    <div className="filter-modal">
      <div className="filter-header">
        <h4>Filter Options</h4>
        <button className="filter-close-btn" onClick={onClose}>
          <FiX size={20} />
        </button>
      </div>
      <div className="filter-content">
        <div className="filter-group">
          <label htmlFor="category-select">Category</label>
          <select
            id="category-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="year-select">Release Year</label>
          <select
            id="year-select"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            <option value="">All Years</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default Filter;
