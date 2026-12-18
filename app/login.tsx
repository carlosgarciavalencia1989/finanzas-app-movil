import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { URL_API } from '@/constants/api';
import { guardarToken } from '@/services/sesion';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function manejarLogin() {
    try {
      const respuesta = await fetch(`${URL_API}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      });

      const datos = await respuesta.json();

      if (respuesta.ok) {
        await guardarToken(datos.access_token);
        router.replace('/');
      } else if (respuesta.status === 422) {
        alert('Revisa que el correo esté bien escrito');
      } else {
        alert('Error: ' + datos.detail);
      }
    } catch (error) {
      console.log('Error en el login:', error);
      alert('No se pudo iniciar sesión. Revisa la conexión con el servidor');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Mis Finanzas</Text>
      <Text style={styles.subtitulo}>Inicia sesión para continuar</Text>

      <TextInput
        style={styles.input}
        placeholder="Correo electrónico"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={true}
      />

      <TouchableOpacity style={styles.boton} onPress={manejarLogin}>
        <Text style={styles.botonTexto}>Iniciar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#EAEAED',
  },
  titulo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F6F5C',
    textAlign: 'center',
  },
  subtitulo: {
    fontSize: 16,
    color: '#85858C',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E1E1E5',
  },
  boton: {
    backgroundColor: '#1F6F5C',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  botonTexto: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});