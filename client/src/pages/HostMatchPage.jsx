import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { getFormatSlots } from '../utils/helpers';
import './HostMatchPage.css';

// Fix leaflet icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Map click handler component
const LocationPicker = ({ onSelect }) => {
  useMapEvents({
    click(e) {
      onSelect([e.latlng.lng, e.latlng.lat]);
    },
  });
  return null;
};

const STEPS = ['Match Info', 'Location & Time', 'Review'];

const HostMatchPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [mapCenter] = useState([20.5937, 78.9629]);
  const [markerPos, setMarkerPos] = useState(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    format: '7v7',
    levelRequired: 'Any',
    entryFee: '',
    duration: '90',
    date: '',
    time: '',
    venueName: '',
    address: '',
    city: '',
    coordinates: [0, 0],
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: value,
      ...(name === 'format' ? { totalSlots: getFormatSlots(value) } : {}),
    }));
  };

  const handleMapClick = (coords) => {
    setMarkerPos([coords[1], coords[0]]);
    setForm((f) => ({ ...f, coordinates: coords }));
  };

  const handleGeolocate = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const coords = [pos.coords.longitude, pos.coords.latitude];
      setMarkerPos([pos.coords.latitude, pos.coords.longitude]);
      setForm((f) => ({ ...f, coordinates: coords }));
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (!form.title || !form.date || !form.time) {
      return toast.error('Please fill all required fields');
    }
    if (form.coordinates[0] === 0 && form.coordinates[1] === 0) {
      return toast.error('Please select a location on the map');
    }

    setSubmitting(true);
    try {
      const totalSlots = getFormatSlots(form.format);
      const payload = {
        title: form.title,
        description: form.description,
        format: form.format,
        totalSlots,
        levelRequired: form.levelRequired,
        entryFee: form.entryFee ? parseFloat(form.entryFee) : 0,
        duration: parseInt(form.duration),
        date: form.date,
        time: form.time,
        location: {
          coordinates: form.coordinates,
          venueName: form.venueName,
          address: form.address,
          city: form.city,
        },
      };
      const res = await api.post('/matches', payload);
      toast.success('Match created successfully! 🎉');
      navigate(`/matches/${res.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create match');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  const totalSlots = getFormatSlots(form.format);

  return (
    <div className="page-container host-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Host a Match</h1>
          <p className="page-subtitle">Create a match and find players to fill your team</p>
        </div>

        {/* Stepper */}
        <div className="stepper">
          {STEPS.map((s, i) => (
            <React.Fragment key={i}>
              <div
                className={`step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}
                onClick={() => i < step && setStep(i)}
              >
                <div className="step-circle">{i < step ? '✓' : i + 1}</div>
                <span className="step-label">{s}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`step-connector ${i < step ? 'done' : ''}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {/* Step 0: Match Info */}
          {step === 0 && (
            <div className="host-card glass-card animate-fade-up">
              <h2 className="host-section-title">⚽ Match Details</h2>

              <div className="form-group">
                <label className="form-label">Match Title *</label>
                <input
                  id="match-title"
                  className="form-input"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Saturday Evening Kickabout"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  id="match-description"
                  className="form-textarea"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Tell players what to expect, rules, etc..."
                  rows={3}
                />
              </div>

              <div className="host-form-row">
                <div className="form-group">
                  <label className="form-label">Format</label>
                  <select id="match-format" className="form-select" name="format" value={form.format} onChange={handleChange}>
                    {['5v5', '6v6', '7v7', '8v8', '11v11'].map((f) => (
                      <option key={f} value={f}>{f} ({getFormatSlots(f)} players total)</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Level Required</label>
                  <select id="match-level" className="form-select" name="levelRequired" value={form.levelRequired} onChange={handleChange}>
                    {['Any', 'Beginner', 'Intermediate', 'Advanced', 'Professional'].map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="host-form-row">
                <div className="form-group">
                  <label className="form-label">Duration (minutes)</label>
                  <select id="match-duration" className="form-select" name="duration" value={form.duration} onChange={handleChange}>
                    {['45', '60', '75', '90', '120'].map((d) => (
                      <option key={d} value={d}>{d} min</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Entry Fee (₹) - optional</label>
                  <input
                    id="match-fee"
                    className="form-input"
                    type="number"
                    name="entryFee"
                    value={form.entryFee}
                    onChange={handleChange}
                    placeholder="0 for free"
                    min="0"
                  />
                </div>
              </div>

              {/* Format preview */}
              <div className="format-preview">
                <div className="format-preview-badge">{form.format}</div>
                <div className="format-preview-info">
                  <strong>{totalSlots} players</strong> needed to fill
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => {
                  if (!form.title) return toast.error('Please enter a match title');
                  setStep(1);
                }}
              >
                Next: Location & Time →
              </button>
            </div>
          )}

          {/* Step 1: Location & Time */}
          {step === 1 && (
            <div className="host-card glass-card animate-fade-up">
              <h2 className="host-section-title">📍 Location & Time</h2>

              <div className="host-form-row">
                <div className="form-group">
                  <label className="form-label">Date *</label>
                  <input
                    id="match-date"
                    className="form-input"
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Time *</label>
                  <input
                    id="match-time"
                    className="form-input"
                    type="time"
                    name="time"
                    value={form.time}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Venue Name</label>
                <input
                  id="match-venue"
                  className="form-input"
                  name="venueName"
                  value={form.venueName}
                  onChange={handleChange}
                  placeholder="e.g. Central Park Ground"
                />
              </div>

              <div className="host-form-row">
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    id="match-city"
                    className="form-input"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="City"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <input
                    id="match-address"
                    className="form-input"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Street address"
                  />
                </div>
              </div>

              {/* Map */}
              <div className="form-group">
                <div className="map-label-row">
                  <label className="form-label">Pin Location on Map *</label>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={handleGeolocate}>
                    📍 Use My Location
                  </button>
                </div>
                <div className="host-map-container">
                  <MapContainer
                    center={markerPos || mapCenter}
                    zoom={markerPos ? 14 : 5}
                    style={{ height: '300px', width: '100%' }}
                    scrollWheelZoom
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='© OpenStreetMap contributors'
                    />
                    <LocationPicker onSelect={handleMapClick} />
                    {markerPos && <Marker position={markerPos} />}
                  </MapContainer>
                </div>
                <p className="map-hint">
                  {markerPos
                    ? `✅ Location pinned: [${form.coordinates[1].toFixed(4)}, ${form.coordinates[0].toFixed(4)}]`
                    : '🖱️ Click on the map to pin your match location'}
                </p>
              </div>

              <div className="host-nav-buttons">
                <button type="button" className="btn btn-ghost" onClick={() => setStep(0)}>← Back</button>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => {
                    if (!form.date || !form.time) return toast.error('Please set date and time');
                    if (!markerPos) return toast.error('Please pin your location on the map');
                    setStep(2);
                  }}
                >
                  Next: Review →
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Review */}
          {step === 2 && (
            <div className="host-card glass-card animate-fade-up">
              <h2 className="host-section-title">✅ Review & Publish</h2>

              <div className="review-grid">
                <div className="review-item">
                  <span className="review-label">Title</span>
                  <span className="review-value">{form.title}</span>
                </div>
                <div className="review-item">
                  <span className="review-label">Format</span>
                  <span className="review-value">{form.format} ({totalSlots} players)</span>
                </div>
                <div className="review-item">
                  <span className="review-label">Level</span>
                  <span className="review-value">{form.levelRequired}</span>
                </div>
                <div className="review-item">
                  <span className="review-label">Date & Time</span>
                  <span className="review-value">{form.date} at {form.time}</span>
                </div>
                <div className="review-item">
                  <span className="review-label">Duration</span>
                  <span className="review-value">{form.duration} minutes</span>
                </div>
                <div className="review-item">
                  <span className="review-label">Venue</span>
                  <span className="review-value">{form.venueName || 'Not specified'}</span>
                </div>
                <div className="review-item">
                  <span className="review-label">City</span>
                  <span className="review-value">{form.city || 'Not specified'}</span>
                </div>
                <div className="review-item">
                  <span className="review-label">Entry Fee</span>
                  <span className="review-value">{form.entryFee ? `₹${form.entryFee}` : 'Free'}</span>
                </div>
                {form.description && (
                  <div className="review-item full-width">
                    <span className="review-label">Description</span>
                    <span className="review-value">{form.description}</span>
                  </div>
                )}
              </div>

              <div className="review-note">
                🏟️ You will automatically be added as the first player when you publish this match.
              </div>

              <div className="host-nav-buttons">
                <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
                <button
                  id="btn-publish-match"
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={submitting}
                >
                  {submitting
                    ? <><span className="spinner spinner-sm" /> Publishing...</>
                    : '🚀 Publish Match'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default HostMatchPage;
