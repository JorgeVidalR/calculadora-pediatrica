import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';

import { inicializarBaseDeDatos } from '../data/database/database';

export default function RootLayout() {
  return (
    <SQLiteProvider
      databaseName="calculadora-pediatrica.db"
      onInit={inicializarBaseDeDatos}
    >
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />
    </SQLiteProvider>
  );
}