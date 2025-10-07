import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Medicine } from '../types';
import { getMedicines, addMedicine, deleteMedicine } from '../utils/storage';
import { generateQRCode } from '../utils/qrCode';
import { Pill, Plus, LogOut, Download, Trash2, QrCode, Menu as MenuIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CreatorDashboard(): JSX.Element {
  const { user, logout } = useAuth();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [medicineName, setMedicineName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (user) loadMedicines();
  }, [user]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      const medicineId = crypto.randomUUID();
      const qrImage = await generateQRCode(medicineId);
      const newMedicine: Medicine = {
        id: medicineId,
        userId: user.id,
        name: medicineName,
        expiryDate,
        qrData: qrImage,
        createdAt: new Date().toISOString(),
      };
      addMedicine(newMedicine);
      loadMedicines();
      setMedicineName('');
      setExpiryDate('');
      setShowForm(false);
    } catch (err) {
      console.error('Error creating medicine:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (medicineId: string) => {
    if (window.confirm('Are you sure you want to delete this medicine?')) {
      deleteMedicine(medicineId);
      loadMedicines();
    }
  };

  const handleDownload = (medicine: Medicine) => {
    const link = document.createElement('a');
    link.href = medicine.qrData;
    link.download = `${medicine.name}-qr.png`;
    link.click();
  };

  const handlePrint = (medicine: Medicine) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Print QR Code - ${medicine.name}</title>
          <style>
            body { display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:100vh; font-family:Arial,sans-serif; margin:0; padding:20px; }
            h1 { margin-bottom:10px; }
            p { margin:5px 0; color:#666; }
            img { margin:20px 0; border:2px solid #ddd; padding:10px; }
          </style>
        </head>
        <body>
          <h1>${medicine.name}</h1>
          <p>Expiry Date: ${new Date(medicine.expiryDate).toLocaleDateString()}</p>
          <img src="${medicine.qrData}" alt="QR Code" />
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-pink-100 main-container">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-pink-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <Pill className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-900 leading-tight">MediTag Creator</h1>
                <p className="text-xs text-gray-600 truncate">Welcome, {user?.fullName}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-3">
                <Link
                  to="/tracker/dashboard"
                  className="flex items-center space-x-2 px-3 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-lg transition-colors"
                >
                  <QrCode className="w-4 h-4" />
                  <span className="text-sm">Tracker</span>
                </Link>
              </div>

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
                      <Link
                        to="/tracker/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-pink-50 md:hidden"
                      >
                        <QrCode className="w-4 h-4 mr-2" />
                        Tracker
                      </Link>
                      <button
                        onClick={() => { setMenuOpen(false); logout(); }}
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
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Your Medicines</h2>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center space-x-2 px-6 py-3 bg-pink-600 hover:bg-pink-700 text-white rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            <span>Add Medicine</span>
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Medicine</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="medicineName" className="block text-sm font-medium text-gray-700 mb-2">Medicine Name</label>
                <input
                  id="medicineName"
                  type="text"
                  value={medicineName}
                  onChange={(e) => setMedicineName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  placeholder="e.g., Aspirin"
                  required
                />
              </div>

              <div>
                <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                <input
                  id="expiryDate"
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-pink-600 hover:bg-pink-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50"
                >
                  {loading ? 'Generating QR...' : 'Generate QR Code'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {medicines.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-200">
            <Pill className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No medicines yet</h3>
            <p className="text-gray-600">Create your first medicine QR code to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr items-stretch">
            {medicines.map((medicine) => (
              <div key={medicine.id} className="flex flex-col h-full bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">{medicine.name}</h3>
                    <p className="text-sm text-gray-600 truncate">Expires: {new Date(medicine.expiryDate).toLocaleDateString()}</p>
                  </div>
                  <button onClick={() => handleDelete(medicine.id)} className="text-red-500 hover:text-red-700 flex-shrink-0">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-4 flex justify-center">
                  <img src={medicine.qrData} alt={`QR code for ${medicine.name}`} className="w-40 h-40 object-contain" />
                </div>

                <div className="flex space-x-2 mt-auto">
                  <button
                    onClick={() => handleDownload(medicine)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-lg font-medium transition-colors"
                  >
                    <Download className="w-4 h-4" /> Download
                  </button>
                  <button
                    onClick={() => handlePrint(medicine)}
                    className="flex-1 px-4 py-2 border border-pink-600 text-pink-600 hover:bg-pink-50 rounded-lg font-medium transition-colors"
                  >
                    Print
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}