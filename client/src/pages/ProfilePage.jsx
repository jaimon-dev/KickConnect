import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  getLevelColor, getLevelScore, getPositionEmoji,
  getAvatarInitials, getAvatarColor
} from '../utils/helpers';
import './ProfilePage.css';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Professional'];
const POSITIONS = ['Any', 'Goalkeeper', 'Defender', 'Midfielder', 'Forward'];

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    position: user?.position || 'Any',
    level: user?.level || 'Beginner',
    city: user?.location?.city || '',
  });

  if (!user) {
    navigate('/login');
    return null;
  }

  const levelCls = getLevelColor(form.level);
  const score = getLevelScore(form.level);
  const avatarBg = getAvatarColor(user.name);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', {
        name: form.name,
        bio: form.bio,
        position: form.position,
        level: form.level,
        location: {
          coordinates: user.location?.coordinates || [0, 0],
          city: form.city,
          address: user.location?.address || '',
        },
      });
      updateUser(res.data);
      setEditing(false);
      toast.success('Profile updated! ✅');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container profile-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">My Profile</h1>
        </div>

        <div className="profile-layout">
          {/* Profile Card */}
          <div className="profile-card glass-card">
            <div className="profile-avatar-wrap">
              <div className="profile-avatar" style={{ background: avatarBg }}>
                {getAvatarInitials(user.name)}
              </div>
              <div className="profile-pos-badge">{getPositionEmoji(form.position)}</div>
            </div>

            {!editing ? (
              <>
                <h2 className="profile-name">{user.name}</h2>
                <p className="profile-email">{user.email}</p>
                {user.location?.city && <div className="profile-city">📍 {user.location.city}</div>}
                <span className={`badge badge-${getLevelColor(user.level)} profile-level-badge`}>
                  🎯 {user.level}
                </span>

                <div className="profile-skill">
                  <div className="profile-skill-header">
                    <span>Skill Rating</span>
                    <span className="profile-skill-score">{score}/100</span>
                  </div>
                  <div className="level-bar">
                    <div className={`level-bar-fill ${levelCls}`} style={{ width: `${score}%` }} />
                  </div>
                </div>

                <div className="profile-stats">
                  <div className="profile-stat">
                    <strong>{user.matchesPlayed || 0}</strong>
                    <span>Played</span>
                  </div>
                  <div className="profile-stat-divider" />
                  <div className="profile-stat">
                    <strong>{user.matchesHosted || 0}</strong>
                    <span>Hosted</span>
                  </div>
                </div>

                {user.bio && (
                  <div className="profile-bio">
                    <h3>About</h3>
                    <p>{user.bio}</p>
                  </div>
                )}

                <button
                  id="btn-edit-profile"
                  className="btn btn-primary"
                  onClick={() => setEditing(true)}
                >
                  ✏️ Edit Profile
                </button>
              </>
            ) : (
              <form className="profile-edit-form" onSubmit={handleSave}>
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input id="profile-name" className="form-input" name="name" value={form.name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input id="profile-city" className="form-input" name="city" value={form.city} onChange={handleChange} placeholder="Your city" />
                </div>
                <div className="form-group">
                  <label className="form-label">Position</label>
                  <select id="profile-position" className="form-select" name="position" value={form.position} onChange={handleChange}>
                    {POSITIONS.map((p) => <option key={p} value={p}>{getPositionEmoji(p)} {p}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Skill Level</label>
                  <select id="profile-level" className="form-select" name="level" value={form.level} onChange={handleChange}>
                    {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                {/* Level preview */}
                <div className="profile-level-preview">
                  <div className="profile-skill-header">
                    <span className={`badge badge-${getLevelColor(form.level)}`}>{form.level}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{getLevelScore(form.level)}/100</span>
                  </div>
                  <div className="level-bar">
                    <div className={`level-bar-fill ${getLevelColor(form.level)}`} style={{ width: `${getLevelScore(form.level)}%` }} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Bio (optional)</label>
                  <textarea id="profile-bio" className="form-textarea" name="bio" value={form.bio} onChange={handleChange} placeholder="Tell others about yourself..." rows={3} maxLength={300} />
                </div>
                <div className="profile-edit-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
                  <button id="btn-save-profile" type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? <><span className="spinner spinner-sm" /> Saving...</> : '💾 Save'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Quick Actions */}
          <div className="profile-actions-section">
            <div className="quick-actions glass-card">
              <h3 className="qa-title">Quick Actions</h3>
              <button className="qa-btn" onClick={() => navigate('/host')}>
                <span className="qa-icon">🏟️</span>
                <div>
                  <div className="qa-label">Host a Match</div>
                  <div className="qa-sub">Create a new football match</div>
                </div>
                <span className="qa-arrow">→</span>
              </button>
              <button className="qa-btn" onClick={() => navigate('/matches')}>
                <span className="qa-icon">⚽</span>
                <div>
                  <div className="qa-label">Find Matches</div>
                  <div className="qa-sub">Browse upcoming games</div>
                </div>
                <span className="qa-arrow">→</span>
              </button>
              <button className="qa-btn" onClick={() => navigate('/players')}>
                <span className="qa-icon">👥</span>
                <div>
                  <div className="qa-label">Find Players</div>
                  <div className="qa-sub">Connect with other players</div>
                </div>
                <span className="qa-arrow">→</span>
              </button>
              <button className="qa-btn" onClick={() => navigate('/my-matches')}>
                <span className="qa-icon">📋</span>
                <div>
                  <div className="qa-label">My Matches</div>
                  <div className="qa-sub">View your match history</div>
                </div>
                <span className="qa-arrow">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
