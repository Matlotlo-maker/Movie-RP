import React, { useState, useEffect } from 'react';
import { Search, Star, Plus, Edit2, Trash2, User } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

// Utility Functions
const getImageUrl = (path, size = 'w500') => 
  path ? `https://image.tmdb.org/t/p/${size}${path}` : 
  'https://via.placeholder.com/300x450/1e293b/64748b?text=No+Image';

const formatDate = (date) => new Date(date).toLocaleDateString();

const calculateAvgRating = (reviews) => {
  if (reviews.length === 0) return 'N/A';
  return (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
};

// API Service
const api = {
  fetchTrendingMovies: async () => {
    try {
      const response = await fetch(`${API_URL}/movies/trending`);
      const data = await response.json();
      return data.results.slice(0, 12);
    } catch (error) {
      console.error('Error fetching movies:', error);
      const response = await fetch(
        'https://api.themoviedb.org/3/trending/movie/week?api_key=15d2ea6d0dc1d476efbca3eba2b9bbfb'
      );
      const data = await response.json();
      return data.results.slice(0, 12);
    }
  },

  searchMovies: async (query) => {
    const response = await fetch(`${API_URL}/movies/search?query=${encodeURIComponent(query)}`);
    const data = await response.json();
    return data.results.slice(0, 12);
  },

  fetchReviews: async () => {
    const response = await fetch(`${API_URL}/reviews`);
    return await response.json();
  },

  createReview: async (review) => {
    const response = await fetch(`${API_URL}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(review)
    });
    return await response.json();
  },

  updateReview: async (id, updates) => {
    const response = await fetch(`${API_URL}/reviews/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    return await response.json();
  },

  deleteReview: async (id) => {
    await fetch(`${API_URL}/reviews/${id}`, { method: 'DELETE' });
  }
};

// Components
const SearchBar = ({ value, onChange, onSearch, placeholder = "Search movies..." }) => (
  <div className="search-bar">
    <input
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyPress={(e) => e.key === 'Enter' && onSearch()}
    />
    <button onClick={onSearch}>
      <Search />
    </button>
  </div>
);

const MovieCard = ({ movie, onClick }) => (
  <div className="movie-card" onClick={onClick}>
    <div className="movie-poster">
      <img src={getImageUrl(movie.poster_path)} alt={movie.title} />
      <div className="movie-rating">
        <Star className="star-icon" />
        {(movie.vote_average || 0).toFixed(1)}
      </div>
    </div>
    <h3>{movie.title}</h3>
  </div>
);

const RatingSelector = ({ rating, onChange, size = 'default' }) => (
  <div className="rating-buttons">
    {[1,2,3,4,5,6,7,8,9,10].map(i => (
      <button
        type="button"
        key={i}
        onClick={() => onChange(i)}
        className={`rating-btn${size === 'small' ? '-sm' : ''} ${rating >= i ? 'active' : ''}`}>
        {i}
      </button>
    ))}
  </div>
);

const ReviewCard = ({ review, currentUser, onEdit, onDelete, isEditing, editData, onEditChange, onSave, onCancel }) => (
  <div className="review-card">
    <div className={review.movieTitle ? "review-header-simple" : "review-header"}>
      <div className={review.movieTitle ? "" : "review-user"}>
        {!review.movieTitle && <div className="user-avatar">{review.userName ? review.userName.charAt(0) : '?'}</div>}
        <div className={review.movieTitle ? "" : "user-info"}>
          {review.movieTitle && <h3>{review.movieTitle}</h3>}
          {!review.movieTitle && <h4>{review.userName || 'Anonymous'}</h4>}
          <div className="review-meta">
            {review.movieTitle && <span className="review-author">{review.userName}</span>}
            <div className="review-rating">
              <Star className="star-icon-filled" />
              <span>{review.rating}/10</span>
            </div>
            <span className="review-date">{formatDate(review.date)}</span>
          </div>
        </div>
      </div>
      {currentUser && review.userName === currentUser && onEdit && onDelete && (
        <div className="review-actions">
          <button onClick={() => onEdit(review)} className="btn-icon edit">
            <Edit2 />
          </button>
          <button onClick={() => onDelete(review.id)} className="btn-icon delete">
            <Trash2 />
          </button>
        </div>
      )}
    </div>
    {isEditing ? (
      <div className="edit-review">
        <RatingSelector rating={editData.rating} onChange={(r) => onEditChange({...editData, rating: r})} size="small" />
        <textarea
          value={editData.comment}
          onChange={(e) => onEditChange({...editData, comment: e.target.value})}
          rows="3"
        />
        <div className="edit-actions">
          <button type="button" onClick={onSave} className="btn-sm-primary">Save</button>
          <button type="button" onClick={onCancel} className="btn-sm-secondary">Cancel</button>
        </div>
      </div>
    ) : (
      <p className="review-text">{review.comment}</p>
    )}
  </div>
);

const ReviewForm = ({ formData, onChange, onSubmit, onCancel }) => (
  <div className="review-form">
    <h3>Write Your Review</h3>
    <div className="form-group">
      <label>Your Name</label>
      <input
        type="text"
        value={formData.userName}
        onChange={(e) => onChange({...formData, userName: e.target.value})}
        placeholder="Enter your name"
      />
    </div>
    <div className="form-group">
      <label>Rating</label>
      <RatingSelector rating={formData.rating} onChange={(r) => onChange({...formData, rating: r})} />
    </div>
    <div className="form-group">
      <label>Your Review</label>
      <textarea
        value={formData.comment}
        onChange={(e) => onChange({...formData, comment: e.target.value})}
        rows="4"
        placeholder="Share your thoughts about this movie..."
      />
    </div>
    <div className="form-actions">
      <button type="button" onClick={onSubmit} className="btn-primary">Submit Review</button>
      <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
    </div>
  </div>
);

const EmptyState = ({ message, icon }) => (
  <div className="empty-state">
    {icon}
    <p>{message}</p>
  </div>
);

// Page Components
const HomePage = ({ movies, loading, searchQuery, onSearchChange, onSearch, onMovieClick }) => (
  <div className="home-page">
    <div className="hero-section">
      <div className="hero-content">
        <h1>Welcome.</h1>
        <p>Millions of movies, TV shows and people to discover. Explore now.</p>
        <div className="search-bar-hero">
          <input
            type="text"
            placeholder="Search for a movie..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && onSearch()}
          />
          <button onClick={onSearch}>Search</button>
        </div>
      </div>
    </div>
    
    <div className="container">
      <div className="trending-header">
        <h2>Trending</h2>
        <div className="trending-tabs">
          <button className="active">Today</button>
          <button>This Week</button>
        </div>
      </div>
      
      {loading ? (
        <div className="loading">Loading movies...</div>
      ) : (
        <div className="movies-grid">
          {movies.map(movie => (
            <MovieCard key={movie.id} movie={movie} onClick={() => onMovieClick(movie)} />
          ))}
        </div>
      )}
    </div>
  </div>
);

const MoviesPage = ({ movies, loading, onMovieClick }) => (
  <div className="movies-page">
    <div className="container">
      <h1>Discover Movies</h1>
      {loading ? (
        <div className="loading">Loading movies...</div>
      ) : (
        <div className="movies-grid">
          {movies.map(movie => (
            <div key={movie.id} onClick={() => onMovieClick(movie)} className="movie-card">
              <img src={getImageUrl(movie.poster_path)} alt={movie.title} />
              <h3>{movie.title}</h3>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
);

const MovieDetailPage = ({ 
  movie, 
  reviews, 
  currentUser, 
  showReviewForm, 
  formData,
  editingReview,
  onFormChange,
  onSubmitReview,
  onUpdateReview,
  onDeleteReview,
  onStartEdit,
  onCancelEdit,
  onToggleForm
}) => {
  const avgRating = calculateAvgRating(reviews);

  return (
    <div className="movie-detail-page">
      <div 
        className="movie-hero"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(15,23,42,1)), url(${movie.backdrop_path ? getImageUrl(movie.backdrop_path, 'original') : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1200'})`,
        }}>
        <div className="container">
          <div className="movie-hero-content">
            <img 
              src={getImageUrl(movie.poster_path)}
              alt={movie.title}
              className="movie-hero-poster"
            />
            <div className="movie-hero-info">
              <h1>{movie.title}</h1>
              <div className="movie-stats">
                <span className="stat">
                  <Star className="star-icon-filled" />
                  {(movie.vote_average || 0).toFixed(1)}
                </span>
                <span>User Rating: {avgRating}</span>
                <span>{reviews.length} Reviews</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="overview-section">
          <h2>Overview</h2>
          <p>{movie.overview || 'No overview available.'}</p>
        </div>

        <div className="reviews-header">
          <h2>Reviews</h2>
          <button type="button" onClick={onToggleForm} className="btn-primary">
            <Plus className="icon" /> Write Review
          </button>
        </div>

        {showReviewForm && (
          <ReviewForm
            formData={formData}
            onChange={onFormChange}
            onSubmit={onSubmitReview}
            onCancel={() => onToggleForm()}
          />
        )}

        <div className="reviews-list">
          {reviews.map(review => (
            <ReviewCard
              key={review.id}
              review={review}
              currentUser={currentUser}
              onEdit={onStartEdit}
              onDelete={onDeleteReview}
              isEditing={editingReview?.id === review.id}
              editData={formData}
              onEditChange={onFormChange}
              onSave={onUpdateReview}
              onCancel={onCancelEdit}
            />
          ))}
          {reviews.length === 0 && (
            <EmptyState message="No reviews yet. Be the first to review!" />
          )}
        </div>
      </div>
    </div>
  );
};

const ReviewsPage = ({ reviews }) => (
  <div className="reviews-page">
    <div className="container">
      <h1>All Reviews</h1>
      <div className="reviews-list">
        {Array.isArray(reviews) && reviews.map(review => (
          <ReviewCard key={review.id} review={review} />
        ))}
        {(!reviews || reviews.length === 0) && <EmptyState message="No reviews yet." />}
      </div>
    </div>
  </div>
);

const ProfilePage = ({ currentUser, reviews, editingReview, formData, onFormChange, onUpdate, onDelete, onStartEdit, onCancelEdit }) => {
  if (!currentUser) {
    return (
      <div className="profile-page">
        <div className="container">
          <EmptyState icon={<User size={64} />} message="Set your name by writing a review!" />
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-header">
          <div className="profile-avatar-large">{currentUser.charAt(0)}</div>
          <div className="profile-info">
            <h1>{currentUser}</h1>
            <p className="profile-stats">{reviews.length} Reviews</p>
          </div>
        </div>

        <h2>My Reviews</h2>
        <div className="reviews-list">
          {reviews.map(review => (
            <ReviewCard
              key={review.id}
              review={review}
              currentUser={currentUser}
              onEdit={onStartEdit}
              onDelete={onDelete}
              isEditing={editingReview?.id === review.id}
              editData={formData}
              onEditChange={onFormChange}
              onSave={onUpdate}
              onCancel={onCancelEdit}
            />
          ))}
          {reviews.length === 0 && (
            <EmptyState message="You haven't written any reviews yet." />
          )}
        </div>
      </div>
    </div>
  );
};

const Navbar = ({ currentPage, onNavigate, searchQuery, onSearchChange, onSearch, currentUser }) => (
  <nav className="navbar">
    <div className="container">
      <div className="nav-content">
        <div className="nav-left">
          <h1 className="logo" onClick={() => onNavigate('home')}>MovieHub</h1>
          <div className="nav-links">
            {['home', 'movies', 'reviews'].map(page => (
              <button 
                key={page}
                onClick={() => onNavigate(page)} 
                className={currentPage === page ? 'active' : ''}>
                {page.charAt(0).toUpperCase() + page.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="nav-right">
          <SearchBar value={searchQuery} onChange={onSearchChange} onSearch={onSearch} />
          {currentUser && (
            <button onClick={() => onNavigate('profile')} className="profile-btn">
              <User />
              <span>{currentUser}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  </nav>
);

// Main App Component
const MovieReviewApp = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [movies, setMovies] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [currentUser, setCurrentUser] = useState(localStorage.getItem('userName') || '');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [formData, setFormData] = useState({ userName: '', rating: 5, comment: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadMovies();
    loadReviews();
  }, []);

  useEffect(() => {
    if (currentUser) localStorage.setItem('userName', currentUser);
  }, [currentUser]);

  const loadMovies = async () => {
    setLoading(true);
    try {
      const data = await api.fetchTrendingMovies();
      setMovies(data);
    } catch (error) {
      console.error('Error loading movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      const data = await api.fetchReviews();
      const list = Array.isArray(data) ? data : [];
      // Normalize reviews so UI has expected fields
      const normalized = list.map(r => ({
        id: r.id,
        movieId: r.movieId != null ? Number(r.movieId) : r.movieId,
        movieTitle: r.movieTitle || '',
        userName: r.userName && String(r.userName).trim() ? String(r.userName).trim() : 'Anonymous',
        rating: r.rating != null ? Number(r.rating) : 0,
        comment: r.comment || '',
        date: r.date || new Date().toISOString()
      }));
      setReviews(normalized);
    } catch (error) {
      console.error('Error loading reviews:', error);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadMovies();
      return;
    }
    setLoading(true);
    try {
      const data = await api.searchMovies(searchQuery);
      setMovies(data);
      setCurrentPage('movies');
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateReview = async () => {
    if (!formData.userName.trim() || !formData.comment.trim()) {
      alert('Please enter your name and review');
      return;
    }

    try {
      const newReview = await api.createReview({
        movieId: selectedMovie.id,
        movieTitle: selectedMovie.title,
        ...formData
      });
      setReviews([newReview, ...reviews]);
      setCurrentUser(formData.userName);
      setFormData({ userName: formData.userName, rating: 5, comment: '' });
      setShowReviewForm(false);
    } catch (error) {
      console.error('Error creating review:', error);
      alert('Failed to create review. Please try again.');
    }
  };

  const handleUpdateReview = async () => {
    try {
      const updated = await api.updateReview(editingReview.id, {
        rating: formData.rating,
        comment: formData.comment
      });
      setReviews(reviews.map(r => r.id === editingReview.id ? updated : r));
      setEditingReview(null);
      setFormData({ userName: currentUser, rating: 5, comment: '' });
    } catch (error) {
      console.error('Error updating review:', error);
      alert('Failed to update review. Please try again.');
    }
  };

  const handleDeleteReview = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.deleteReview(id);
      setReviews(reviews.filter(r => r.id !== id));
    } catch (error) {
      console.error('Error deleting review:', error);
      alert('Failed to delete review. Please try again.');
    }
  };

  const startEdit = (review) => {
    setEditingReview(review);
    setFormData({ userName: review.userName, rating: review.rating, comment: review.comment });
  };

  const openMovieDetails = (movie) => {
    setSelectedMovie(movie);
    setCurrentPage('movieDetail');
  };

  const toggleReviewForm = () => {
    setFormData({ userName: currentUser, rating: 5, comment: '' });
    setShowReviewForm(!showReviewForm);
  };

  const getMovieReviews = (movieId) => Array.isArray(reviews) ? reviews.filter(r => r.movieId === movieId) : [];
  const getUserReviews = () => Array.isArray(reviews) ? reviews.filter(r => r.userName === currentUser) : [];

  return (
    <div className="app">
      <Navbar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearch={handleSearch}
        currentUser={currentUser}
      />

      {currentPage === 'home' && (
        <HomePage
          movies={movies}
          loading={loading}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearch={handleSearch}
          onMovieClick={openMovieDetails}
        />
      )}

      {currentPage === 'movies' && (
        <MoviesPage movies={movies} loading={loading} onMovieClick={openMovieDetails} />
      )}

      {currentPage === 'movieDetail' && selectedMovie && (
        <MovieDetailPage
          movie={selectedMovie}
          reviews={getMovieReviews(selectedMovie.id)}
          currentUser={currentUser}
          showReviewForm={showReviewForm}
          formData={formData}
          editingReview={editingReview}
          onFormChange={setFormData}
          onSubmitReview={handleCreateReview}
          onUpdateReview={handleUpdateReview}
          onDeleteReview={handleDeleteReview}
          onStartEdit={startEdit}
          onCancelEdit={() => setEditingReview(null)}
          onToggleForm={toggleReviewForm}
        />
      )}

      {currentPage === 'reviews' && <ReviewsPage reviews={reviews} />}

      {currentPage === 'profile' && (
        <ProfilePage
          currentUser={currentUser}
          reviews={getUserReviews()}
          editingReview={editingReview}
          formData={formData}
          onFormChange={setFormData}
          onUpdate={handleUpdateReview}
          onDelete={handleDeleteReview}
          onStartEdit={startEdit}
          onCancelEdit={() => setEditingReview(null)}
        />
      )}

      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif; background: #0f172a; color: #e2e8f0; }
        .app { min-height: 100vh; }
        .container { max-width: 1400px; margin: 0 auto; padding: 0 2rem; }
        .navbar { background: #1e293b; border-bottom: 1px solid #334155; position: sticky; top: 0; z-index: 100; }
        .nav-content { display: flex; justify-content: space-between; align-items: center; padding: 1rem 0; }
        .nav-left, .nav-right { display: flex; align-items: center; gap: 2rem; }
        .logo { font-size: 1.5rem; font-weight: bold; color: #3b82f6; cursor: pointer; }
        .nav-links { display: flex; gap: 1rem; }
        .nav-links button { background: none; border: none; color: #94a3b8; padding: 0.5rem 1rem; cursor: pointer; border-radius: 0.5rem; transition: all 0.2s; }
        .nav-links button:hover, .nav-links button.active { color: #3b82f6; background: #1e293b; }
        .search-bar { display: flex; gap: 0.5rem; }
        .search-bar input { background: #0f172a; border: 1px solid #334155; padding: 0.5rem 1rem; border-radius: 0.5rem; color: #e2e8f0; min-width: 250px; }
        .search-bar button { background: #3b82f6; border: none; padding: 0.5rem 1rem; border-radius: 0.5rem; color: white; cursor: pointer; display: flex; align-items: center; }
        .profile-btn { display: flex; align-items: center; gap: 0.5rem; background: #334155; border: none; padding: 0.5rem 1rem; border-radius: 0.5rem; color: #e2e8f0; cursor: pointer; }
        .hero-section { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 6rem 2rem; text-align: center; }
        .hero-content h1 { font-size: 3rem; margin-bottom: 1rem; }
        .hero-content p { font-size: 1.2rem; margin-bottom: 2rem; opacity: 0.9; }
        .search-bar-hero { max-width: 600px; margin: 0 auto; display: flex; gap: 0.5rem; }
        .search-bar-hero input { flex: 1; padding: 1rem; border-radius: 0.5rem; border: none; font-size: 1rem; }
        .search-bar-hero button { padding: 1rem 2rem; background: #1e293b; border: none; color: white; border-radius: 0.5rem; cursor: pointer; font-weight: bold; }
        .trending-header { display: flex; justify-content: space-between; align-items: center; margin: 3rem 0 2rem; }
        .trending-tabs { display: flex; gap: 0.5rem; }
        .trending-tabs button { background: #1e293b; border: 1px solid #334155; padding: 0.5rem 1rem; border-radius: 0.5rem; color: #94a3b8; cursor: pointer; }
        .trending-tabs button.active { background: #3b82f6; color: white; border-color: #3b82f6; }
        .movies-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 2rem; margin-bottom: 3rem; }
        .movie-card { cursor: pointer; transition: transform 0.2s; }
        .movie-card:hover { transform: translateY(-5px); }
        .movie-poster { position: relative; border-radius: 0.5rem; overflow: hidden; margin-bottom: 0.5rem; }
        .movie-poster img, .movie-card img { width: 100%; display: block; aspect-ratio: 2/3; object-fit: cover; }
        .movie-rating { position: absolute; top: 0.5rem; right: 0.5rem; background: rgba(0,0,0,0.8); padding: 0.25rem 0.5rem; border-radius: 0.25rem; display: flex; align-items: center; gap: 0.25rem; font-size: 0.875rem; }
        .star-icon { width: 14px; height: 14px; fill: #fbbf24; stroke: #fbbf24; }
        .movie-card h3 { font-size: 1rem; color: #e2e8f0; }
        .movie-hero { background-size: cover; background-position: center; padding: 4rem 0; }
        .movie-hero-content { display: flex; gap: 2rem; align-items: flex-start; }
        .movie-hero-poster { width: 300px; border-radius: 0.5rem; }
        .movie-hero-info h1 { font-size: 2.5rem; margin-bottom: 1rem; }
        .movie-stats { display: flex; gap: 2rem; font-size: 1.1rem; }
        .stat { display: flex; align-items: center; gap: 0.5rem; }
        .star-icon-filled { width: 20px; height: 20px; fill: #fbbf24; stroke: #fbbf24; }
        .overview-section { margin: 3rem 0; }
        .overview-section h2 { margin-bottom: 1rem; }
        .overview-section p { line-height: 1.8; color: #cbd5e1; }
        .reviews-header { display: flex; justify-content: space-between; align-items: center; margin: 3rem 0 2rem; }
        .btn-primary { background: #3b82f6; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 0.5rem; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; font-weight: 600; }
        .btn-secondary { background: #334155; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 0.5rem; cursor: pointer; }
        .review-form { background: #1e293b; padding: 2rem; border-radius: 0.5rem; margin-bottom: 2rem; }
        .form-group { margin-bottom: 1.5rem; }
        .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 600; }
        .form-group input, .form-group textarea { width: 100%; background: #0f172a; border: 1px solid #334155; padding: 0.75rem; border-radius: 0.5rem; color: #e2e8f0; }
        .rating-buttons { display: flex; gap: 0.5rem; }
        .rating-btn, .rating-btn-sm { background: #334155; border: none; padding: 0.5rem 1rem; border-radius: 0.25rem; color: #94a3b8; cursor: pointer; }
        .rating-btn-sm { padding: 0.25rem 0.75rem; font-size: 0.875rem; }
        .rating-btn.active, .rating-btn-sm.active { background: #3b82f6; color: white; }
        .form-actions, .edit-actions { display: flex; gap: 1rem; }
        .btn-sm-primary { background: #3b82f6; color: white; border: none; padding: 0.5rem 1rem; border-radius: 0.25rem; cursor: pointer; }
        .btn-sm-secondary { background: #334155; color: white; border: none; padding: 0.5rem 1rem; border-radius: 0.25rem; cursor: pointer; }
        .reviews-list { display: flex; flex-direction: column; gap: 1.5rem; }
        .review-card { background: #1e293b; padding: 1.5rem; border-radius: 0.5rem; }
        .review-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; }
        .review-user { display: flex; gap: 1rem; align-items: center; }
        .user-avatar { width: 48px; height: 48px; border-radius: 50%; background: #3b82f6; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; font-weight: bold; }
        .user-info h4 { margin-bottom: 0.5rem; }
        .review-meta { display: flex; gap: 1rem; font-size: 0.875rem; color: #94a3b8; align-items: center; }
        .review-rating { display: flex; align-items: center; gap: 0.25rem; }
        .review-actions { display: flex; gap: 0.5rem; }
        .btn-icon { background: none; border: none; color: #94a3b8; cursor: pointer; padding: 0.5rem; border-radius: 0.25rem; }
        .btn-icon:hover { background: #334155; }
        .btn-icon.edit:hover { color: #3b82f6; }
        .btn-icon.delete:hover { color: #ef4444; }
        .review-text { line-height: 1.8; color: #cbd5e1; }
        .review-header-simple { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; }
        .review-header-simple h3 { margin-bottom: 0.5rem; color: #3b82f6; }
        .review-author { font-weight: 600; }
        .edit-review { display: flex; flex-direction: column; gap: 1rem; }
        .edit-review textarea { width: 100%; background: #0f172a; border: 1px solid #334155; padding: 0.75rem; border-radius: 0.5rem; color: #e2e8f0; }
        .empty-state { text-align: center; padding: 3rem; color: #64748b; }
        .empty-state svg { margin-bottom: 1rem; }
        .profile-header { display: flex; gap: 2rem; align-items: center; margin: 3rem 0; }
        .profile-avatar-large { width: 100px; height: 100px; border-radius: 50%; background: #3b82f6; display: flex; align-items: center; justify-content: center; font-size: 3rem; font-weight: bold; }
        .profile-info h1 { margin-bottom: 0.5rem; }
        .profile-stats { color: #94a3b8; }
        .loading { text-align: center; padding: 3rem; }
        .movies-page, .reviews-page, .profile-page { padding: 3rem 0; }
        .icon { width: 20px; height: 20px; }
        @media (max-width: 768px) {
          .nav-content { flex-direction: column; gap: 1rem; }
          .nav-left, .nav-right { width: 100%; justify-content: center; }
          .search-bar input { min-width: 200px; }
          .hero-content h1 { font-size: 2rem; }
          .movie-hero-content { flex-direction: column; }
          .movie-hero-poster { width: 100%; max-width: 300px; }
          .movies-grid { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 1rem; }
        }
      `}</style>
    </div>
  );
};

export default MovieReviewApp;