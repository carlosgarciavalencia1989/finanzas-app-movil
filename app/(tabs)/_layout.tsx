import { Redirect, Tabs } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { URL_API } from '@/constants/api';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { borrarToken, obtenerToken } from '@/services/sesion';

type EstadoSesion = 'revisando' | 'dentro' | 'fuera';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const [estado, setEstado] = useState<EstadoSesion>('revisando');

  useEffect(() => {
    async function revisarSesion() {
      try {
        const token = await obtenerToken();

        if (token === null) {
          setEstado('fuera');
          return;
        }

        const respuesta = await fetch(`${URL_API}/perfil`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (respuesta.ok) {
          setEstado('dentro');
          return;
        }

        if (respuesta.status === 401) {
          await borrarToken();
        }
        setEstado('fuera');
      } catch (error) {
        console.log('Error al revisar la sesión:', error);
        setEstado('fuera');
      }
    }

    revisarSesion();
  }, []);

  if (estado === 'revisando') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: '#EAEAED' }}>
        <ActivityIndicator size="large" color="#1F6F5C" />
      </View>
    );
  }

  if (estado === 'fuera') {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}