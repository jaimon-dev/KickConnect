import React from 'react';
import { Link } from 'react-router-dom';
import {
  getLevelColor, getPositionEmoji, formatDate, formatTime,
  getMatchStatusBadge
} from '../utils/helpers';
import './MatchCard.css';

const MatchCard = ({ match, showDistance, distance }) => {
  const status = getMatchStatusBadge(match);
  const slotsLeft = match.totalSlots - (match.players?.length || 0);
  const isFull = slotsLeft <= 0;
  const levelCls = getLevelColor(match.levelRequired);
  const fillPercent = ((match.players?.length || 0) / match.totalSlots) * 100;

  return (
    <Link to={`/matches/${match._id}`} className="match-card glass-card animate-fade-up">
      {/* Header */}
      <div className="mc-header">
        <div className="mc-format-badge">{match.format}</div>
        <span className={`badge ${status.cls}`}>{status.label}</span>
      </div>

      {/* Title */}
      <h3 className="mc-title">{match.title}</h3>

      {/* Venue */}
      <div className="mc-venue">
        <span className="mc-venue-icon">📍</span>
        <span>{match.location?.venueName || match.location?.city || 'Location TBD'}</span>
        {showDistance && distance !== undefined && (
          <span className="mc-distance">{distance.toFixed(1)} km away</span>
        )}
      </div>

      {/* Date / Time */}
      <div className="mc-datetime">
        <div className="mc-datetime-item">
          <span className="mc-datetime-icon">📅</span>
          <span>{formatDate(match.date)}</span>
        </div>
        <div className="mc-datetime-item">
          <span className="mc-datetime-icon">⏰</span>
          <span>{formatTime(match.time)}</span>
        </div>
      </div>

      {/* Level & Host */}
      <div className="mc-meta">
        <span className={`badge badge-${levelCls}`}>
          {match.levelRequired === 'Any' ? '🌍 All Levels' : `🎯 ${match.levelRequired}`}
        </span>
        {match.entryFee > 0 && (
          <span className="mc-fee">₹{match.entryFee}</span>
        )}
      </div>

      {/* Slots */}
      <div className="mc-slots">
        <div className="mc-slots-header">
          <span className="mc-slots-label">Players</span>
          <span className="mc-slots-count">
            <strong>{match.players?.length || 0}</strong> / {match.totalSlots}
          </span>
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
        <div className="mc-slots-dots">
          {Array.from({ length: match.totalSlots }).map((_, i) => (
            <div
              key={i}
              className={`slot-dot ${i < (match.players?.length || 0) ? 'filled' : 'empty'}`}
            />
          ))}
        </div>
      </div>

      {/* Host info */}
      {match.host && (
        <div className="mc-host">
          <div className="mc-host-avatar">
            {match.host.name?.[0]?.toUpperCase()}
          </div>
          <span className="mc-host-name">Hosted by {match.host.name}</span>
          <span className={`badge badge-${getLevelColor(match.host.level)} mc-host-level`}>
            {match.host.level}
          </span>
        </div>
      )}
    </Link>
  );
};

export default MatchCard;
