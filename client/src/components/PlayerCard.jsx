import React from 'react';
import { Link } from 'react-router-dom';
import {
  getLevelColor, getLevelScore, getPositionEmoji,
  getAvatarInitials, getAvatarColor
} from '../utils/helpers';
import './PlayerCard.css';

const PlayerCard = ({ player }) => {
  const levelCls = getLevelColor(player.level);
  const score = getLevelScore(player.level);
  const avatarBg = getAvatarColor(player.name);

  return (
    <Link to={`/players/${player._id}`} className="player-card glass-card">
      <div className="pc-avatar-wrap">
        <div className="pc-avatar" style={{ background: avatarBg }}>
          {player.avatar ? (
            <img src={player.avatar} alt={player.name} />
          ) : (
            getAvatarInitials(player.name)
          )}
        </div>
        <div className="pc-position-badge">
          {getPositionEmoji(player.position)}
        </div>
      </div>

      <div className="pc-info">
        <h3 className="pc-name">{player.name}</h3>
        <span className="pc-position">{player.position}</span>

        <div className="pc-level">
          <span className={`badge badge-${levelCls}`}>{player.level}</span>
        </div>

        <div className="pc-score">
          <div className="pc-score-header">
            <span className="pc-score-label">Skill</span>
            <span className="pc-score-value">{score}/100</span>
          </div>
          <div className="level-bar">
            <div
              className={`level-bar-fill ${levelCls}`}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>

        {player.bio && (
          <p className="pc-bio">{player.bio.slice(0, 80)}{player.bio.length > 80 ? '…' : ''}</p>
        )}

        <div className="pc-stats">
          <div className="pc-stat">
            <strong>{player.matchesPlayed || 0}</strong>
            <span>Played</span>
          </div>
          <div className="pc-stat-divider" />
          <div className="pc-stat">
            <strong>{player.matchesHosted || 0}</strong>
            <span>Hosted</span>
          </div>
          {player.location?.city && (
            <>
              <div className="pc-stat-divider" />
              <div className="pc-stat pc-city">
                <span>📍 {player.location.city}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </Link>
  );
};

export default PlayerCard;
