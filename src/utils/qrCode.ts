import QRCode from 'qrcode';

export const generateQRCode = async (productId: string): Promise<string> => {
  const qrData = `PROD_TRACK_${JSON.stringify({ productId })}`;
  try {
    const dataUrl = await QRCode.toDataURL(qrData, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    return dataUrl;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw error;
  }
};

export const parseQRData = (qrString: string): { productId: string } | null => {
  try {
    if (!qrString.startsWith('PROD_TRACK_')) {
      return null;
    }
    const jsonPart = qrString.replace('PROD_TRACK_', '');
    const parsed = JSON.parse(jsonPart);
    return parsed;
  } catch (error) {
    console.error('Error parsing QR data:', error);
    return null;
  }
};
