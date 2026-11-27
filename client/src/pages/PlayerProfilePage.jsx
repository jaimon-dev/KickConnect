import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { getLevelColor, getLevelScore, getPositionEmoji, getAvatarInitials, getAvatarColor, formatDate } from '../utils/helpers';
import './PlayerProfilePage.css';

const PlayerProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlayer = async () => {
      try {
        const res = await api.get(`/players/${id}`);
        setPlayer(res.data);
      } catch {
        navigate('/players');
      } finally {
        setLoading(false);
      }
    };
    fetchPlayer();
  }, [id]);

  if (loading) return (
    <div className="page-container">
      <div className="loading-container"><div className="spinner" /><span>Loading profile...</span></div>
    </div>
  );
  if (!player) return null;

  const levelCls = getLevelColor(player.level);
  const score = getLevelScore(player.level);
  const avatarBg = getAvatarColor(player.name);

  return (
    <div className="page-container player-profile-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>

        <div className="pp-layout">
          {/* Profile card */}
          <div className="pp-profile-card glass-card">
            <div className="pp-avatar-wrap">
              <div className="pp-avatar" style={{ background: avatarBg }}>
                {player.avatar ? <img src={player.avatar} alt={player.name} /> : getAvatarInitials(player.name)}
              </div>
              <div className="pp-pos-badge">{getPositionEmoji(player.position)}</div>
            </div>

            <h1 className="pp-name">{player.name}</h1>
            <p className="pp-position">{player.position}</p>

            {player.location?.city && (
              <div className="pp-city">📍 {player.location.city}</div>
            )}

            <span className={`badge badge-${levelCls} pp-level-badge`}>
              🎯 {player.level} Level
            </span>

            {/* Skill bar */}
            <div className="pp-skill">
              <div className="pp-skill-header">
                <span>Skill Rating</span>
                <span className="pp-skill-score">{score}/100</span>
              </div>
              <div className="level-bar">
                <div className={`level-bar-fill ${levelCls}`} style={{ width: `${score}%` }} />
              </div>
            </div>

            {/* Stats */}
            <div className="pp-stats">
              <div className="pp-stat">
                <strong>{player.matchesPlayed || 0}</strong>
                <span>Matches Played</span>
              </div>
              <div className="pp-stat-divider" />
              <div className="pp-stat">
                <strong>{player.matchesHosted || 0}</strong>
                <span>Matches Hosted</span>
              </div>
            </div>

            {player.bio && (
              <div className="pp-bio">
                <h3>About</h3>
                <p>{player.bio}</p>
              </div>
            )}
          </div>

          {/* Matches */}
          <div className="pp-matches">
            {player.hostedMatches?.length > 0 && (
              <div className="pp-matches-section glass-card">
                <h2 className="pp-section-title">Hosted Matches</h2>
                <div className="pp-matches-list">
                  {player.hostedMatches.map((m) => (
                    <div
                      key={m._id}
                      className="pp-match-item"
                      onClick={() => navigate(`/matches/${m._id}`)}
                    >
                      <div className="pp-match-title">{m.title}</div>
                      <div className="pp-match-meta">
                        <span>{formatDate(m.date)}</span>
                        <span className={`badge badge-${m.status === 'cancelled' ? 'cancelled' : 'upcoming'}`}>
                          {m.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {player.joinedMatches?.length > 0 && (
              <div className="pp-matches-section glass-card">
                <h2 className="pp-section-title">Joined Matches</h2>
                <div className="pp-matches-list">
                  {player.joinedMatches.map((m) => (
                    <div
                      key={m._id}
                      className="pp-match-item"
                      onClick={() => navigate(`/matches/${m._id}`)}
                    >
                      <div className="pp-match-title">{m.title}</div>
                      <div className="pp-match-meta">
                        <span>{formatDate(m.date)}</span>
                        <span className={`badge badge-${m.status === 'cancelled' ? 'cancelled' : 'upcoming'}`}>
                          {m.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!player.hostedMatches?.length && !player.joinedMatches?.length && (
              <div className="empty-state glass-card">
                <div className="empty-state-icon">⚽</div>
                <div className="empty-state-title">No match history yet</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerProfilePage;
