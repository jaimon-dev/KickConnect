import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatTime, getMatchStatusBadge } from '../utils/helpers';
import './MyMatchesPage.css';

const MyMatchesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [hostedMatches, setHostedMatches] = useState([]);
  const [joinedMatches, setJoinedMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('hosted');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    const fetchMyMatches = async () => {
      try {
        const res = await api.get('/matches/user/my-matches');
        setHostedMatches(res.data.hosted || []);
        setJoinedMatches(res.data.joined || []);
      } catch {
        setHostedMatches([]);
        setJoinedMatches([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMyMatches();
  }, [user]);

  const MatchRow = ({ match }) => {
    const status = getMatchStatusBadge(match);
    return (
      <div className="my-match-row" onClick={() => navigate(`/matches/${match._id}`)}>
        <div className="mmr-left">
          <div className="mmr-format">{match.format}</div>
          <div className="mmr-info">
            <div className="mmr-title">{match.title}</div>
            <div className="mmr-meta">
              <span>📅 {formatDate(match.date)}</span>
              <span>⏰ {formatTime(match.time)}</span>
              {match.location?.city && <span>📍 {match.location.city}</span>}
            </div>
          </div>
        </div>
        <div className="mmr-right">
          <div className="mmr-slots">
            <strong>{match.players?.length || 0}</strong>/{match.totalSlots}
          </div>
          <span className={`badge ${status.cls}`}>{status.label}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="page-container my-matches-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">My Matches</h1>
          <p className="page-subtitle">Track all your hosted and joined matches</p>
        </div>

        {/* Tabs */}
        <div className="my-matches-tabs">
          <button
            id="tab-hosted"
            className={`my-tab ${activeTab === 'hosted' ? 'active' : ''}`}
            onClick={() => setActiveTab('hosted')}
          >
            🏟️ Hosted ({hostedMatches.length})
          </button>
          <button
            id="tab-joined"
            className={`my-tab ${activeTab === 'joined' ? 'active' : ''}`}
            onClick={() => setActiveTab('joined')}
          >
            ⚽ Joined ({joinedMatches.length})
          </button>
        </div>

        {loading ? (
          <div className="loading-container"><div className="spinner" /><span>Loading matches...</span></div>
        ) : (
          <>
            {activeTab === 'hosted' && (
              hostedMatches.length > 0 ? (
                <div className="my-matches-list glass-card">
                  {hostedMatches.map((m) => <MatchRow key={m._id} match={m} />)}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">🏟️</div>
                  <div className="empty-state-title">No hosted matches yet</div>
                  <p className="empty-state-desc">Create your first match and bring players together!</p>
                  <Link to="/host" className="btn btn-primary">Host a Match</Link>
                </div>
              )
            )}

            {activeTab === 'joined' && (
              joinedMatches.length > 0 ? (
                <div className="my-matches-list glass-card">
                  {joinedMatches.map((m) => <MatchRow key={m._id} match={m} />)}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">⚽</div>
                  <div className="empty-state-title">No joined matches yet</div>
                  <p className="empty-state-desc">Browse matches and find your next game!</p>
                  <Link to="/matches" className="btn btn-primary">Find Matches</Link>
                </div>
              )
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MyMatchesPage;
