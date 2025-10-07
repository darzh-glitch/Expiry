import { useState, useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getProductById } from '../utils/storage';
import { parseQRData } from '../utils/qrCode';
import { QrCode, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';

export const Scanner = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    productName?: string;
  } | null>(null);

  useEffect(() => {
    let html5QrCode: Html5Qrcode | null = null;

    const startScanner = async () => {
      try {
        html5QrCode = new Html5Qrcode('qr-reader');
        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 }
          },
          onScanSuccess,
          () => {}
        );
        setScanning(true);
      } catch (err) {
        console.error('Error starting scanner:', err);
        setResult({
          success: false,
          message: 'Unable to access camera. Please check permissions.'
        });
      }
    };

    const onScanSuccess = (decodedText: string) => {
      if (html5QrCode) {
        html5QrCode.stop();
        setScanning(false);
      }

      const parsedData = parseQRData(decodedText);

      if (!parsedData) {
        setResult({
          success: false,
          message: 'Invalid QR code. This is not an ExpiryTracker QR code.'
        });
        return;
      }

      const product = getProductById(parsedData.productId);

      if (!product) {
        setResult({
          success: false,
          message: 'Product not found. This QR code may be invalid.'
        });
        return;
      }

      if (product.userId !== user?.id) {
        setResult({
          success: false,
          message: 'Unauthorized. This product belongs to another user.'
        });
        return;
      }

      setResult({
        success: true,
        message: 'Product verified successfully!',
        productName: product.name
      });
    };

    startScanner();

    return () => {
      if (html5QrCode && scanning) {
        html5QrCode.stop().catch(console.error);
      }
    };
  }, [user]);

  const handleRescan = () => {
    setResult(null);
    window.location.reload();
  };

  const handleGoToDashboard = () => {
    navigate('/tracker/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-pink-100 main-container">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <button
              onClick={() => navigate('/tracker/dashboard')}
              className="flex items-center space-x-2 text-gray-700 hover:text-gray-900"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Dashboard</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-100 rounded-full mb-4">
            <QrCode className="w-8 h-8 text-pink-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">QR Code Scanner</h1>
          <p className="text-gray-600">Scan your ExpiryTracker QR codes</p>
        </div>

        {!result ? (
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div id="qr-reader" className="w-full rounded-lg overflow-hidden"></div>
            {scanning && (
              <div className="mt-4 text-center">
                <p className="text-sm text-gray-600">Position the QR code within the frame</p>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
            <div className="text-center">
              {result.success ? (
                <>
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
                    <CheckCircle className="w-12 h-12 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Success!</h2>
                  <p className="text-gray-600 mb-2">{result.message}</p>
                  {result.productName && (
                    <p className="text-lg font-semibold text-pink-600 mb-6">{result.productName}</p>
                  )}
                </>
              ) : (
                <>
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-4">
                    <XCircle className="w-12 h-12 text-red-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Scan Failed</h2>
                  <p className="text-gray-600 mb-6">{result.message}</p>
                </>
              )}

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={handleGoToDashboard}
                  className="px-6 py-3 bg-pink-600 hover:bg-pink-700 text-white rounded-lg transition-colors font-semibold"
                >
                  Go to Dashboard
                </button>
                <button
                  onClick={handleRescan}
                  className="px-6 py-3 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors font-semibold"
                >
                  Scan Another
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Instructions</h3>
          <ul className="space-y-2 text-gray-600">
            <li className="flex items-start">
              <span className="font-semibold text-teal-600 mr-2">1.</span>
              <span>Allow camera access when prompted</span>
            </li>
            <li className="flex items-start">
              <span className="font-semibold text-teal-600 mr-2">2.</span>
              <span>Position the QR code within the scanning frame</span>
            </li>
            <li className="flex items-start">
              <span className="font-semibold text-teal-600 mr-2">3.</span>
              <span>Hold steady until the code is recognized</span>
            </li>
            <li className="flex items-start">
              <span className="font-semibold text-teal-600 mr-2">4.</span>
              <span>Only your own ExpiryTracker QR codes will be accepted</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
