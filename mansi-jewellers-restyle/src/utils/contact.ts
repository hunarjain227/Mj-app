import { Alert, Linking } from 'react-native';

export async function openUrl(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Mansi Jewellers', 'Could not open the link on this device.');
  }
}

export const openWhatsApp = (number: string, message: string) =>
  openUrl(`https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`);

export const callNumber = (phone: string) => openUrl(`tel:${phone.replace(/[^\d+]/g, '')}`);
