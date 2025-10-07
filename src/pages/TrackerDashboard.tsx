import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Medicine } from '../types';
import { getMedicines } from '../utils/storage';
import { calculateTimeRemaining, getExpiryStatus, getExpiryColor } from '../utils/expiry';
import { Activity, LogOut, QrCode, Pill, Menu as MenuIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TrackerDashboard(): JSX.Element {
  const { user, logout } = useAuth();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [, setTick] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (user) {
      loadMedicines();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    const interval = setInterval(() => setTick((p) => p + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  // close menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (!menuRef.current) return;
      if (menuButtonRef.current && menuButtonRef.current.contains(e.target as Node)) return;
      if (!menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const loadMedicines = () => {
    if (!user) return;
    const userMedicines = getMedicines(user.id);
    setMedicines(userMedicines);
  };

  const formatTimeRemaining = (expiryDate: string) => {
    const time = calculateTimeRemaining(expiryDate);
    if (time.isExpired) return 'EXPIRED';
    return `${time.days}d ${time.hours}h ${time.minutes}m ${time.seconds}s`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-pink-100 main-container">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-pink-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-900 leading-tight">ExpiryTracker Dashboard</h1>
                <p className="text-xs text-gray-600 truncate">Welcome, {user?.fullName}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Primary actions: visible on md+ */}
              <div className="hidden md:flex items-center space-x-3">
                <Link
                  to="/tracker/scanner"
                  className="flex items-center space-x-2 px-3 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-lg transition-colors"
                >
                  <QrCode className="w-4 h-4" />
                  <span className="text-sm">Scan QR</span>
                </Link>
                <Link
                  to="/creator/dashboard"
                  className="flex items-center space-x-2 px-3 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-lg transition-colors"
                >
                  <Pill className="w-4 h-4" />
                  <span className="text-sm">Creator</span>
                </Link>
              </div>

              {/* Menu button (always visible) */}
              <div className="relative">
                <button
                  ref={menuButtonRef}
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-haspopup="true"
                  aria-expanded={menuOpen}
                  className="p-2 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-pink-300"
                >
                  <MenuIcon className="w-5 h-5 text-gray-700" />
                </button>

                {menuOpen && (
                  <div
                    ref={menuRef}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 z-50 overflow-hidden"
                  >
                    <div className="py-1">
                      {/* Mobile-only actions */}
                      <Link
                        to="/tracker/scanner"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-pink-50 md:hidden"
                      >
                        <QrCode className="w-4 h-4 mr-2" />
                        Scan QR
                      </Link>

                      <Link
                        to="/creator/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-pink-50 md:hidden"
                      >
                        <Pill className="w-4 h-4 mr-2" />
                        Creator
                      </Link>

                      {/* Logout (always in menu as requested) */}
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          logout();
                        }}
                        className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-pink-50"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Your Medicine Inventory</h2>
          <p className="text-gray-600 mt-1">Track expiry dates in real-time</p>
        </div>

        {medicines.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-200">
            <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No medicines tracked</h3>
            <p className="text-gray-600 mb-6">Scan a QR code or create a medicine to get started</p>
            <div className="flex justify-center space-x-4">
              <Link
                to="/tracker/scanner"
                className="flex items-center space-x-2 px-6 py-3 bg-pink-600 hover:bg-pink-700 text-white rounded-lg transition-colors"
              >
                <QrCode className="w-5 h-5" />
                <span>Scan QR Code</span>
              </Link>
              <Link
                to="/creator/dashboard"
                className="flex items-center space-x-2 px-6 py-3 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <Pill className="w-5 h-5" />
                <span>Create Medicine</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr items-stretch">
            {medicines.map((medicine) => {
              const status = getExpiryStatus(medicine.expiryDate);
              const colorClass = getExpiryColor(status);

              return (
                <div
                  key={medicine.id}
                  className={`flex flex-col h-full bg-white rounded-xl shadow-lg p-6 border-2 ${colorClass} hover:shadow-xl transition-all`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 truncate" title={medicine.name}>
                        {medicine.name}
                      </h3>
                      <p className="text-sm text-gray-600 truncate">Expires: {new Date(medicine.expiryDate).toLocaleDateString()}</p>
                    </div>

                    <div
                      className={`ml-4 flex-shrink-0 px-3 py-1 rounded-full text-xs font-semibold ${
                        status === 'safe'
                          ? 'bg-green-100 text-green-700'
                          : status === 'warning'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {status === 'safe' ? 'SAFE' : status === 'warning' ? 'EXPIRING SOON' : 'EXPIRED'}
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4 mb-4 text-center">
                    <div className="text-2xl font-bold text-gray-900 mb-1 whitespace-nowrap overflow-hidden text-ellipsis">
                      {formatTimeRemaining(medicine.expiryDate)}
                    </div>
                    <div className="text-xs text-gray-600">{status === 'expired' ? 'This medicine has expired' : 'Time remaining'}</div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500 mt-auto">
                    <span className="truncate">Added: {new Date(medicine.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Color Legend</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 bg-green-500 rounded-full"></div>
              <div>
                <div className="font-semibold text-gray-900">Safe</div>
                <div className="text-sm text-gray-600">More than 7 days remaining</div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 bg-orange-500 rounded-full"></div>
              <div>
                <div className="font-semibold text-gray-900">Expiring Soon</div>
                <div className="text-sm text-gray-600">7 days or less remaining</div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 bg-red-500 rounded-full"></div>
              <div>
                <div className="font-semibold text-gray-900">Expired</div>
                <div className="text-sm text-gray-600">Past expiry date</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
