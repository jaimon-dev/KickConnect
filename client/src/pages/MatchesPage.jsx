import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import MatchCard from '../components/MatchCard';
import { haversineDistance } from '../utils/helpers';
import './MatchesPage.css';

const FORMATS = ['All', '5v5', '6v6', '7v7', '8v8', '11v11'];
const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced', 'Professional'];

const MatchesPage = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [userLocation, setUserLocation] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [filters, setFilters] = useState({
    level: 'All', format: 'All', radius: 50, nearMe: false,
  });
  const [search, setSearch] = useState('');

  const fetchMatches = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.level !== 'All') params.set('level', filters.level);
      if (filters.format !== 'All') params.set('format', filters.format);
      if (filters.nearMe && userLocation) {
        params.set('lat', userLocation.lat);
        params.set('lng', userLocation.lng);
        params.set('radius', filters.radius);
      }
      params.set('limit', '50');

      const res = await api.get(`/matches?${params}`);
      setMatches(res.data.matches || []);
      setTotal(res.data.total || 0);
    } catch {
      setMatches([]);
    } finally {
      setLoading(false);
    }
  }, [filters, userLocation]);

  useEffect(() => { fetchMatches(); }, [fetchMatches]);

  const handleGetLocation = () => {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setFilters((f) => ({ ...f, nearMe: true }));
        setGeoLoading(false);
      },
      () => {
        setGeoLoading(false);
        alert('Location access denied. Please enable location permissions.');
      }
    );
  };

  const filteredMatches = matches.filter((m) =>
    m.title.toLowerCase().includes(search.toLowerCase()) ||
    m.location?.city?.toLowerCase().includes(search.toLowerCase()) ||
    m.location?.venueName?.toLowerCase().includes(search.toLowerCase())
  );

  const getDistance = (match) => {
    if (!userLocation || !match.location?.coordinates?.length) return undefined;
    const [lng, lat] = match.location.coordinates;
    return haversineDistance(userLocation.lat, userLocation.lng, lat, lng);
  };

  return (
    <div className="page-container matches-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <h1 className="page-title">Find Matches</h1>
          <p className="page-subtitle">
            {total > 0 ? `${total} upcoming matches found` : 'Discover football matches near you'}
          </p>
        </div>

        {/* Filters Bar */}
        <div className="filters-bar glass-card">
          {/* Search */}
          <div className="filter-search-wrap">
            <span className="filter-search-icon">🔍</span>
            <input
              id="match-search"
              className="filter-search-input"
              placeholder="Search by title, city or venue..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Format filter */}
          <div className="filter-chips-group">
            <span className="filter-chips-label">Format</span>
            <div className="filter-chips">
              {FORMATS.map((fmt) => (
                <button
                  key={fmt}
                  id={`filter-format-${fmt.toLowerCase()}`}
                  className={`filter-chip ${filters.format === (fmt === 'All' ? 'All' : fmt) ? 'active' : ''}`}
                  onClick={() => setFilters((f) => ({ ...f, format: fmt }))}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {/* Level filter */}
          <div className="filter-chips-group">
            <span className="filter-chips-label">Level</span>
            <div className="filter-chips">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  id={`filter-level-${lvl.toLowerCase()}`}
                  className={`filter-chip ${filters.level === lvl ? 'active' : ''}`}
                  onClick={() => setFilters((f) => ({ ...f, level: lvl }))}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Geo filter */}
          <div className="filter-geo">
            {!filters.nearMe ? (
              <button
                id="btn-near-me"
                className="btn btn-ghost btn-sm"
                onClick={handleGetLocation}
                disabled={geoLoading}
              >
                {geoLoading ? <><span className="spinner spinner-sm" /> Locating...</> : '📍 Near Me'}
              </button>
            ) : (
              <div className="geo-active">
                <span className="geo-dot" />
                <span>Within {filters.radius}km</span>
                <input
                  type="range"
                  min="5"
                  max="200"
                  value={filters.radius}
                  onChange={(e) => setFilters((f) => ({ ...f, radius: +e.target.value }))}
                  className="geo-radius-slider"
                />
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setFilters((f) => ({ ...f, nearMe: false }))}
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="loading-container">
            <div className="spinner" />
            <span>Finding matches...</span>
          </div>
        ) : filteredMatches.length > 0 ? (
          <div className="matches-grid">
            {filteredMatches.map((match) => (
              <MatchCard
                key={match._id}
                match={match}
                showDistance={filters.nearMe}
                distance={getDistance(match)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <div className="empty-state-title">No matches found</div>
            <p className="empty-state-desc">
              Try adjusting filters or be the first to host a match in your area!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MatchesPage;
