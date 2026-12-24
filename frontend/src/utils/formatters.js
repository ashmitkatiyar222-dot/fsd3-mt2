export const EVENT_CATEGORIES = ['Workshop', 'Seminar', 'Hackathon', 'Competition'];

export const formatDate = (value) => {
  if (!value) return 'TBA';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const getDateBadge = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { month: 'TBD', day: '--' };
  return {
    month: new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date).toUpperCase(),
    day: String(date.getDate()).padStart(2, '0'),
  };
};

export const getCategoryClass = (category) => {
  switch (category) {
    case 'Workshop':
      return 'badge--workshop';
    case 'Seminar':
      return 'badge--seminar';
    case 'Hackathon':
      return 'badge--hackathon';
    case 'Competition':
      return 'badge--competition';
    default:
      return '';
  }
};

export const isUpcomingEvent = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return date >= startOfToday;
};
