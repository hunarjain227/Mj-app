import { ComponentProps, useEffect } from 'react';
import { Redirect, Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, fonts } from '@/constants/theme';
import { useAuthStore } from '@/store/authStore';
import { startCatalogSync } from '@/store/catalogStore';
import { startUserSync } from '@/store/userStore';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TABS: { name: string; labelKey: string; icon: IconName; iconOn: IconName }[] = [
  { name: 'index', labelKey: 'tabHome', icon: 'home-outline', iconOn: 'home' },
  { name: 'collections', labelKey: 'tabCollections', icon: 'grid-outline', iconOn: 'grid' },
  { name: 'discover', labelKey: 'tabDiscover', icon: 'sparkles-outline', iconOn: 'sparkles' },
  { name: 'wishlist', labelKey: 'tabWishlist', icon: 'heart-outline', iconOn: 'heart' },
  { name: 'profile', labelKey: 'tabProfile', icon: 'person-outline', iconOn: 'person' },
];

export default function TabsLayout() {
  const { t } = useTranslation();
  const { user, initializing } = useAuthStore();
  const uid = user?.uid;

  useEffect(() => {
    if (!uid) return;
    const stopCatalog = startCatalogSync();
    const stopUser = startUserSync(uid);
    return () => { stopCatalog(); stopUser(); };
  }, [uid]);

  if (initializing) return null;
  if (!user) return <Redirect href="/(auth)/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.chocolate,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.ivory, borderTopColor: colors.line, height: 64, paddingTop: 6 },
        tabBarLabelStyle: { fontFamily: fonts.bodyMedium, fontSize: 11, marginBottom: 6 },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(tab.labelKey),
            tabBarIcon: ({ focused, color }) => <Ionicons name={focused ? tab.iconOn : tab.icon} size={24} color={String(color)} />,
          }}
        />
      ))}
    </Tabs>
  );
}
