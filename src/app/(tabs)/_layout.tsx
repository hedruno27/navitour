import { Tabs } from 'expo-router/tabs';
import { useTranslation } from 'react-i18next';
import type { ColorValue } from 'react-native';

import { Icon, type IconName } from '@/components';
import { colors, fonts } from '@/theme/tokens';

function tabIcon(name: IconName) {
  // Ícono decorativo: la pestaña ya tiene su texto. El color lo da la barra (activo / inactivo).
  return ({ focused }: { focused: boolean; color: ColorValue }) => (
    <Icon name={name} color={focused ? colors.navy900 : colors.inkMuted} />
  );
}

/** Barra inferior: Explorar (mapa y búsqueda) · Rutas (catálogo) · Perfil. */
export default function TabsLayout() {
  const { t } = useTranslation();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.navy900,
        tabBarInactiveTintColor: colors.inkMuted,
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 12 },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line },
      }}>
      <Tabs.Screen name="index" options={{ title: t('tabs.explore'), tabBarIcon: tabIcon('mapDl') }} />
      <Tabs.Screen name="lines" options={{ title: t('tabs.lines'), tabBarIcon: tabIcon('bus') }} />
      <Tabs.Screen name="profile" options={{ title: t('tabs.profile'), tabBarIcon: tabIcon('user') }} />
    </Tabs>
  );
}
