import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Redirect, Tabs } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { URL_API } from '@/constants/api';
import { borrarToken, obtenerToken } from '@/services/sesion';

type EstadoSesion = 'revisando' | 'dentro' | 'fuera';

export default function TabLayout() {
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
        tabBarActiveTintColor: '#1A1A1D',
        tabBarInactiveTintColor: '#85858C',
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color }) => <MaterialIcons size={24} name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="presupuestos"
        options={{
          title: 'Presup.',
          tabBarIcon: ({ color }) => <MaterialIcons size={24} name="track-changes" color={color} />,
        }}
      />
      <Tabs.Screen
        name="metas"
        options={{
          title: 'Metas',
          tabBarIcon: ({ color }) => <MaterialIcons size={24} name="favorite" color={color} />,
        }}
      />
    </Tabs>
  );
}