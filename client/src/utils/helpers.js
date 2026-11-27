// Utility helpers shared across the app

export const getLevelColor = (level) => {
  const map = {
    Beginner: 'beginner',
    Intermediate: 'intermediate',
    Advanced: 'advanced',
    Professional: 'professional',
  };
  return map[level] || 'beginner';
};

export const getLevelScore = (level) => {
  const map = {
    Beginner: 20,
    Intermediate: 45,
    Advanced: 70,
    Professional: 95,
  };
  return map[level] || 0;
};

export const getPositionEmoji = (position) => {
  const map = {
    Goalkeeper: '🧤',
    Defender: '🛡️',
    Midfielder: '⚙️',
    Forward: '⚡',
    Any: '⚽',
  };
  return map[position] || '⚽';
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatTime = (time) => {
  if (!time) return '';
  const [h, m] = time.split(':');
  const hour = parseInt(h);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${m} ${ampm}`;
};

export const getMatchStatusBadge = (match) => {
  if (match.status === 'cancelled') return { label: 'Cancelled', cls: 'badge-cancelled' };
  if (match.players?.length >= match.totalSlots) return { label: 'Full', cls: 'badge-full' };
  return { label: 'Open', cls: 'badge-upcoming' };
};

export const getAvatarInitials = (name = '') => {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
};

export const getAvatarColor = (name = '') => {
  const colors = [
    '#00e676', '#7c4dff', '#ff6b35', '#29b6f6',
    '#aed581', '#ffb74d', '#ff7043', '#4fc3f7',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

export const getFormatSlots = (format) => {
  const map = {
    '5v5': 10, '6v6': 12, '7v7': 14,
    '8v8': 16, '11v11': 22,
  };
  return map[format] || 14;
};

export const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
