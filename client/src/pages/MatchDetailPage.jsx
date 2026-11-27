import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  getLevelColor, getPositionEmoji, formatDate, formatTime,
  getAvatarInitials, getAvatarColor
} from '../utils/helpers';
import './MatchDetailPage.css';

// Fix Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const MatchDetailPage = () => {
  const { id } = useParams();
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchMatch = async () => {
      try {
        const res = await api.get(`/matches/${id}`);
        setMatch(res.data);
      } catch {
        toast.error('Match not found');
        navigate('/matches');
      } finally {
        setLoading(false);
      }
    };
    fetchMatch();
  }, [id]);

  const isHost = user && match?.host?._id === user._id;
  const isJoined = user && match?.players?.some((p) => p.user?._id === user._id);
  const isFull = match && match.players?.length >= match.totalSlots;

  const handleJoin = async () => {
    if (!user) return navigate('/login');
    setActionLoading(true);
    try {
      const res = await api.put(`/matches/${id}/join`);
      setMatch(res.data);
      await refreshUser();
      toast.success('You joined the match! ⚽');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not join match');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeave = async () => {
    setActionLoading(true);
    try {
      await api.put(`/matches/${id}/leave`);
      const res = await api.get(`/matches/${id}`);
      setMatch(res.data);
      await refreshUser();
      toast.success('Left the match');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not leave match');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Cancel this match? This cannot be undone.')) return;
    setActionLoading(true);
    try {
      await api.put(`/matches/${id}/cancel`);
      toast.success('Match cancelled');
      navigate('/my-matches');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel match');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return (
    <div className="page-container">
      <div className="loading-container"><div className="spinner" /><span>Loading match...</span></div>
    </div>
  );

  if (!match) return null;

  const coords = match.location?.coordinates;
  const hasCoords = coords && coords[0] !== 0 && coords[1] !== 0;
  const mapCenter = hasCoords ? [coords[1], coords[0]] : [28.6139, 77.2090];

  const levelCls = getLevelColor(match.levelRequired);
  const fillPercent = (match.players.length / match.totalSlots) * 100;

  return (
    <div className="page-container match-detail-page">
      <div className="container">
        {/* Back */}
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Back to Matches
        </button>

        <div className="md-layout">
          {/* Main */}
          <div className="md-main">
            {/* Header card */}
            <div className="md-header-card glass-card">
              <div className="md-header-top">
                <div className="md-format">{match.format}</div>
                <span className={`badge badge-${match.status === 'cancelled' ? 'cancelled' : isFull ? 'full' : 'upcoming'}`}>
                  {match.status === 'cancelled' ? 'Cancelled' : isFull ? 'Full' : 'Open'}
                </span>
              </div>

              <h1 className="md-title">{match.title}</h1>

              {match.description && (
                <p className="md-description">{match.description}</p>
              )}

              <div className="md-info-grid">
                <div className="md-info-item">
                  <span className="md-info-icon">📅</span>
                  <div>
                    <div className="md-info-label">Date</div>
                    <div className="md-info-value">{formatDate(match.date)}</div>
                  </div>
                </div>
                <div className="md-info-item">
                  <span className="md-info-icon">⏰</span>
                  <div>
                    <div className="md-info-label">Time</div>
                    <div className="md-info-value">{formatTime(match.time)} ({match.duration} min)</div>
                  </div>
                </div>
                <div className="md-info-item">
                  <span className="md-info-icon">📍</span>
                  <div>
                    <div className="md-info-label">Venue</div>
                    <div className="md-info-value">{match.location?.venueName || 'TBD'}</div>
                    <div className="md-info-sub">{match.location?.address || match.location?.city}</div>
                  </div>
                </div>
                <div className="md-info-item">
                  <span className="md-info-icon">🎯</span>
                  <div>
                    <div className="md-info-label">Level Required</div>
                    <span className={`badge badge-${levelCls}`}>{match.levelRequired}</span>
                  </div>
                </div>
                {match.entryFee > 0 && (
                  <div className="md-info-item">
                    <span className="md-info-icon">💰</span>
                    <div>
                      <div className="md-info-label">Entry Fee</div>
                      <div className="md-info-value">₹{match.entryFee}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Slots bar */}
              <div className="md-slots">
                <div className="md-slots-header">
                  <span>Player Slots</span>
                  <span><strong>{match.players.length}</strong> / {match.totalSlots} filled</span>
                </div>
                <div className="mc-slots-bar">
                  <div
                    className="mc-slots-fill"
                    style={{
                      width: `${Math.min(fillPercent, 100)}%`,
                      background: isFull
                        ? 'linear-gradient(90deg, var(--warning), var(--accent))'
                        : 'linear-gradient(90deg, var(--primary), var(--primary-dark))',
                    }}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              {match.status === 'upcoming' && (
                <div className="md-actions">
                  {isHost ? (
                    <button
                      id="btn-cancel-match"
                      className="btn btn-danger"
                      onClick={handleCancel}
                      disabled={actionLoading}
                    >
                      {actionLoading ? <span className="spinner spinner-sm" /> : '❌'} Cancel Match
                    </button>
                  ) : isJoined ? (
                    <button
                      id="btn-leave-match"
                      className="btn btn-ghost"
                      onClick={handleLeave}
                      disabled={actionLoading}
                    >
                      {actionLoading ? <span className="spinner spinner-sm" /> : '🚪'} Leave Match
                    </button>
                  ) : (
                    <button
                      id="btn-join-match"
                      className="btn btn-primary btn-lg"
                      onClick={handleJoin}
                      disabled={actionLoading || isFull}
                    >
                      {actionLoading ? <span className="spinner spinner-sm" /> : '⚽'}
                      {isFull ? 'Match is Full' : 'Join Match'}
                    </button>
                  )}
                  {isHost && (
                    <div className="md-host-badge">👑 You are the host</div>
                  )}
                </div>
              )}
            </div>

            {/* Players list */}
            <div className="md-players-card glass-card">
              <h2 className="md-section-title">
                Players ({match.players.length}/{match.totalSlots})
              </h2>
              <div className="md-players-grid">
                {match.players.map((p, i) => {
                  const player = p.user;
                  if (!player) return null;
                  const isPlayerHost = match.host?._id === player._id;
                  return (
                    <div key={i} className={`md-player-item ${isPlayerHost ? 'is-host' : ''}`}>
                      <div
                        className="md-player-avatar"
                        style={{ background: getAvatarColor(player.name) }}
                      >
                        {getAvatarInitials(player.name)}
                      </div>
                      <div className="md-player-info">
                        <span className="md-player-name">
                          {player.name}
                          {isPlayerHost && <span className="md-host-crown">👑</span>}
                        </span>
                        <span className={`badge badge-${getLevelColor(player.level)}`} style={{ fontSize: '0.65rem', padding: '0.15rem 0.4rem' }}>
                          {player.level}
                        </span>
                      </div>
                      <span className="md-player-pos">{getPositionEmoji(player.position)}</span>
                    </div>
                  );
                })}
                {/* Empty slots */}
                {Array.from({ length: Math.max(0, match.totalSlots - match.players.length) }).map((_, i) => (
                  <div key={`empty-${i}`} className="md-player-item empty">
                    <div className="md-player-avatar empty-avatar">?</div>
                    <span className="md-player-empty">Open slot</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="md-sidebar">
            {/* Host card */}
            {match.host && (
              <div className="md-host-card glass-card">
                <h3 className="md-section-title">Match Host</h3>
                <div className="md-host-profile">
                  <div
                    className="md-host-avatar"
                    style={{ background: getAvatarColor(match.host.name) }}
                  >
                    {getAvatarInitials(match.host.name)}
                  </div>
                  <div>
                    <div className="md-host-name">
                      👑 {match.host.name}
                    </div>
                    <span className={`badge badge-${getLevelColor(match.host.level)}`}>
                      {match.host.level}
                    </span>
                  </div>
                </div>
                <div className="md-host-stats">
                  <div className="stat-card">
                    <div className="stat-value">{match.host.matchesHosted || 0}</div>
                    <div className="stat-label">Hosted</div>
                  </div>
                </div>
                {match.host.bio && (
                  <p className="md-host-bio">{match.host.bio}</p>
                )}
              </div>
            )}

            {/* Map */}
            <div className="md-map-card glass-card">
              <h3 className="md-section-title">📍 Location</h3>
              <div className="md-map-container">
                <MapContainer
                  center={mapCenter}
                  zoom={hasCoords ? 15 : 5}
                  style={{ height: '220px', width: '100%' }}
                  scrollWheelZoom={false}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='© OpenStreetMap contributors'
                  />
                  {hasCoords && (
                    <Marker position={mapCenter}>
                      <Popup>
                        <strong>{match.location.venueName || match.title}</strong>
                        <br />{match.location.address || match.location.city}
                      </Popup>
                    </Marker>
                  )}
                </MapContainer>
              </div>
              <div className="md-map-address">
                📍 {match.location?.venueName && `${match.location.venueName}, `}
                {match.location?.address || match.location?.city || 'Location not specified'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MatchDetailPage;
