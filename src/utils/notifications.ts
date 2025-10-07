import { LocalNotifications } from '@capacitor/local-notifications';
import { getProducts } from './storage';
import { Product } from '../types';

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

    const products = getProducts(userId);
    const notifications: any[] = [];

    products.forEach((product: Product, index: number) => {
      const expiryDate = new Date(product.expiryDate);
      const now = new Date();

      if (expiryDate > now) {
        const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        // Schedule notification 7 days before if more than 7 days left
        if (daysUntilExpiry > 7) {
          const sevenDaysBefore = new Date(expiryDate.getTime() - 7 * 24 * 60 * 60 * 1000);
          notifications.push({
            id: parseInt(`${product.id}7`),
            title: 'Product Expiring Soon',
            body: `${product.name} expires in 7 days`,
            schedule: { at: sevenDaysBefore },
            sound: 'default',
            attachments: [],
            actionTypeId: '',
            extra: { productId: product.id }
          });
        }

        // Schedule notification 1 day before if more than 1 day left
        if (daysUntilExpiry > 1) {
          const oneDayBefore = new Date(expiryDate.getTime() - 24 * 60 * 60 * 1000);
          notifications.push({
            id: parseInt(`${product.id}1`),
            title: 'Product Expiring Tomorrow',
            body: `${product.name} expires tomorrow`,
            schedule: { at: oneDayBefore },
            sound: 'default',
            attachments: [],
            actionTypeId: '',
            extra: { productId: product.id }
          });
        }

        // Schedule notification on expiry day
        notifications.push({
          id: parseInt(`${product.id}0`),
          title: 'Product Expired',
          body: `${product.name} has expired`,
          schedule: { at: expiryDate },
          sound: 'default',
          attachments: [],
          actionTypeId: '',
          extra: { productId: product.id }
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
