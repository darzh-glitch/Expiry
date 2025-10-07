import { LocalNotifications } from '@capacitor/local-notifications';
import { getMedicines } from './storage';
import { Medicine } from '../types';

export const requestNotificationPermissions = async (): Promise<boolean> => {
  try {
    const result = await LocalNotifications.requestPermissions() as any;
    return result.granted;
  } catch (error) {
    console.error('Error requesting notification permissions:', error);
    return false;
  }
};

export const scheduleExpiryNotifications = async (userId: string) => {
  try {
    // Cancel existing notifications first
    await LocalNotifications.cancel({ notifications: [] });

    const medicines = getMedicines(userId);
    const notifications: any[] = [];

    medicines.forEach((medicine: Medicine, index: number) => {
      const expiryDate = new Date(medicine.expiryDate);
      const now = new Date();

      if (expiryDate > now) {
        const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        // Schedule notification 7 days before if more than 7 days left
        if (daysUntilExpiry > 7) {
          const sevenDaysBefore = new Date(expiryDate.getTime() - 7 * 24 * 60 * 60 * 1000);
          notifications.push({
            id: parseInt(`${medicine.id}7`),
            title: 'Medicine Expiring Soon',
            body: `${medicine.name} expires in 7 days`,
            schedule: { at: sevenDaysBefore },
            sound: 'default',
            attachments: [],
            actionTypeId: '',
            extra: { medicineId: medicine.id }
          });
        }

        // Schedule notification 1 day before if more than 1 day left
        if (daysUntilExpiry > 1) {
          const oneDayBefore = new Date(expiryDate.getTime() - 24 * 60 * 60 * 1000);
          notifications.push({
            id: parseInt(`${medicine.id}1`),
            title: 'Medicine Expiring Tomorrow',
            body: `${medicine.name} expires tomorrow`,
            schedule: { at: oneDayBefore },
            sound: 'default',
            attachments: [],
            actionTypeId: '',
            extra: { medicineId: medicine.id }
          });
        }

        // Schedule notification on expiry day
        notifications.push({
          id: parseInt(`${medicine.id}0`),
          title: 'Medicine Expired',
          body: `${medicine.name} has expired`,
          schedule: { at: expiryDate },
          sound: 'default',
          attachments: [],
          actionTypeId: '',
          extra: { medicineId: medicine.id }
        });
      }
    });

    if (notifications.length > 0) {
      await LocalNotifications.schedule({ notifications });
      console.log(`Scheduled ${notifications.length} expiry notifications`);
    }
  } catch (error) {
    console.error('Error scheduling notifications:', error);
  }
};
