export interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  isExpired: boolean;
}

export const calculateTimeRemaining = (expiryDate: string): TimeRemaining => {
  const expiry = new Date(expiryDate).getTime();
  const now = new Date().getTime();
  const diff = expiry - now;

  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
      isExpired: true
    };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return {
    days,
    hours,
    minutes,
    seconds,
    totalMs: diff,
    isExpired: false
  };
};

export const getExpiryStatus = (expiryDate: string): 'safe' | 'warning' | 'expired' => {
  const timeRemaining = calculateTimeRemaining(expiryDate);

  if (timeRemaining.isExpired) {
    return 'expired';
  }

  if (timeRemaining.days <= 7) {
    return 'warning';
  }

  return 'safe';
};

export const getExpiryColor = (status: 'safe' | 'warning' | 'expired'): string => {
  switch (status) {
    case 'safe':
      return 'text-green-600 bg-green-50 border-green-200';
    case 'warning':
      return 'text-orange-600 bg-orange-50 border-orange-200';
    case 'expired':
      return 'text-red-600 bg-red-50 border-red-200';
  }
};
