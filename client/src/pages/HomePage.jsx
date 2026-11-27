import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import MatchCard from '../components/MatchCard';
import './HomePage.css';

const STATS = [
  { value: '2.4K+', label: 'Players Connected' },
  { value: '890+', label: 'Matches Hosted' },
  { value: '120+', label: 'Cities Active' },
  { value: '98%', label: 'Match Fill Rate' },
];

const FEATURES = [
  {
    icon: '📍',
    title: 'Find Nearby Matches',
    desc: 'Discover football matches happening near you in real-time using GPS-based search.',
  },
  {
    icon: '🏟️',
    title: 'Host Your Match',
    desc: 'Create and host matches at your preferred venue. Set the format, level, and invite players.',
  },
  {
    icon: '🎯',
    title: 'Skill Level Matching',
    desc: 'Join games that match your skill level – Beginner to Professional, no mismatches.',
  },
  {
    icon: '👥',
    title: 'Connect with Players',
    desc: 'Build your football network, find regular teammates, and never miss a game again.',
  },
];

const HomePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [featuredMatches, setFeaturedMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/matches?limit=3&status=upcoming');
        setFeaturedMatches(res.data.matches || []);
      } catch {
        setFeaturedMatches([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-blob hero-blob-1" />
          <div className="hero-blob hero-blob-2" />
          <div className="hero-grid" />
        </div>

        <div className="container hero-content">
          <div className="hero-badge animate-fade-up">
            <span className="hero-badge-dot" />
            Live matches happening near you
          </div>

          <h1 className="hero-title animate-fade-up" style={{ animationDelay: '0.1s' }}>
            Never Miss a
            <span className="hero-title-accent"> Football</span>
            <br />Match Again
          </h1>

          <p className="hero-subtitle animate-fade-up" style={{ animationDelay: '0.2s' }}>
            Connect with players at your skill level, find matches near you,
            and host your own games. The ultimate football community platform.
          </p>

          <div className="hero-cta animate-fade-up" style={{ animationDelay: '0.3s' }}>
            {user ? (
              <>
                <button className="btn btn-primary btn-lg" onClick={() => navigate('/matches')}>
                  ⚽ Find Matches
                </button>
                <button className="btn btn-ghost btn-lg" onClick={() => navigate('/host')}>
                  🏟️ Host a Match
                </button>
              </>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg pulse-glow">
                  ⚡ Get Started Free
                </Link>
                <Link to="/matches" className="btn btn-ghost btn-lg">
                  Browse Matches
                </Link>
              </>
            )}
          </div>

          {/* Stats */}
          <div className="hero-stats animate-fade-up" style={{ animationDelay: '0.4s' }}>
            {STATS.map((s, i) => (
              <div key={i} className="hero-stat">
                <div className="hero-stat-value">{s.value}</div>
                <div className="hero-stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating ball */}
        <div className="hero-ball">⚽</div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Everything You Need</h2>
            <p className="section-desc">One platform to solve all your football needs</p>
          </div>
          <div className="features-grid">
            {FEATURES.map((f, i) => (
              <div key={i} className="feature-card glass-card animate-fade-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="feature-icon">{f.icon}</div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Matches */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Upcoming Matches</h2>
            <Link to="/matches" className="btn btn-ghost btn-sm">View All →</Link>
          </div>

          {loading ? (
            <div className="loading-container">
              <div className="spinner" />
              <span>Loading matches...</span>
            </div>
          ) : featuredMatches.length > 0 ? (
            <div className="matches-grid">
              {featuredMatches.map((match) => (
                <MatchCard key={match._id} match={match} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">⚽</div>
              <div className="empty-state-title">No matches yet</div>
              <p className="empty-state-desc">Be the first to host a match in your area!</p>
              <Link to="/host" className="btn btn-primary">Host a Match</Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card glass-card">
            <div className="cta-content">
              <h2 className="cta-title">Ready to Play?</h2>
              <p className="cta-desc">Join thousands of players finding their perfect match every day.</p>
              {!user && (
                <Link to="/register" className="btn btn-primary btn-lg">
                  ⚡ Create Your Profile
                </Link>
              )}
              {user && (
                <div className="cta-actions">
                  <Link to="/matches" className="btn btn-primary btn-lg">Find Matches</Link>
                  <Link to="/host" className="btn btn-accent btn-lg">Host a Match</Link>
                </div>
              )}
            </div>
            <div className="cta-ball">⚽</div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-logo">
            <span>⚽</span> KickConnect
          </div>
          <p className="footer-tagline">The football community connector</p>
          <p className="footer-copy">© 2024 KickConnect. Built with ❤️ for football lovers.</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
