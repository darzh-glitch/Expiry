import QRCode from 'qrcode';

export const generateQRCode = async (medicineId: string): Promise<string> => {
  const qrData = `MEDI_TRACK_${JSON.stringify({ medicineId })}`;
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

export const parseQRData = (qrString: string): { medicineId: string } | null => {
  try {
    if (!qrString.startsWith('MEDI_TRACK_')) {
      return null;
    }
    const jsonPart = qrString.replace('MEDI_TRACK_', '');
    const parsed = JSON.parse(jsonPart);
    return parsed;
  } catch (error) {
    console.error('Error parsing QR data:', error);
    return null;
  }
};
