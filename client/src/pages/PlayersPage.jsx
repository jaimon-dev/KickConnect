import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import PlayerCard from '../components/PlayerCard';
import './PlayersPage.css';

const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced', 'Professional'];
const POSITIONS = ['All', 'Goalkeeper', 'Defender', 'Midfielder', 'Forward'];

const PlayersPage = () => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ level: 'All', position: 'All', nearMe: false, radius: 30 });
  const [userLocation, setUserLocation] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);

  const fetchPlayers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.level !== 'All') params.set('level', filters.level);
      if (filters.position !== 'All') params.set('position', filters.position);
      if (filters.nearMe && userLocation) {
        params.set('lat', userLocation.lat);
        params.set('lng', userLocation.lng);
        params.set('radius', filters.radius);
      }
      params.set('limit', '60');
      const res = await api.get(`/players?${params}`);
      setPlayers(res.data.players || []);
      setTotal(res.data.total || 0);
    } catch {
      setPlayers([]);
    } finally {
      setLoading(false);
    }
  }, [filters, userLocation]);

  useEffect(() => { fetchPlayers(); }, [fetchPlayers]);

  const handleGetLocation = () => {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setFilters((f) => ({ ...f, nearMe: true }));
        setGeoLoading(false);
      },
      () => setGeoLoading(false)
    );
  };

  const filtered = players.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.location?.city?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container players-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Find Players</h1>
          <p className="page-subtitle">Connect with {total > 0 ? `${total}` : ''} football players near you</p>
        </div>

        {/* Filters */}
        <div className="filters-bar glass-card">
          <div className="filter-search-wrap">
            <span className="filter-search-icon">🔍</span>
            <input
              id="player-search"
              className="filter-search-input"
              placeholder="Search by name or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-chips-group">
            <span className="filter-chips-label">Level</span>
            <div className="filter-chips">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  id={`player-filter-level-${lvl.toLowerCase()}`}
                  className={`filter-chip ${filters.level === lvl ? 'active' : ''}`}
                  onClick={() => setFilters((f) => ({ ...f, level: lvl }))}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-chips-group">
            <span className="filter-chips-label">Position</span>
            <div className="filter-chips">
              {POSITIONS.map((pos) => (
                <button
                  key={pos}
                  id={`player-filter-pos-${pos.toLowerCase()}`}
                  className={`filter-chip ${filters.position === pos ? 'active' : ''}`}
                  onClick={() => setFilters((f) => ({ ...f, position: pos }))}
                >
                  {pos}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-geo">
            {!filters.nearMe ? (
              <button
                id="btn-players-near-me"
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
                  type="range" min="5" max="200"
                  value={filters.radius}
                  onChange={(e) => setFilters((f) => ({ ...f, radius: +e.target.value }))}
                  className="geo-radius-slider"
                />
                <button className="btn btn-ghost btn-sm" onClick={() => setFilters((f) => ({ ...f, nearMe: false }))}>✕</button>
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="loading-container"><div className="spinner" /><span>Finding players...</span></div>
        ) : filtered.length > 0 ? (
          <div className="players-grid">
            {filtered.map((player) => (
              <PlayerCard key={player._id} player={player} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <div className="empty-state-title">No players found</div>
            <p className="empty-state-desc">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlayersPage;
