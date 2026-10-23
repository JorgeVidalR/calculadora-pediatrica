import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { calcularMedicamentos } from '../domain/medications/medicationRules';

import PesoPacienteBanner from '@/components/PesoPacienteBanner';

import type {
  OrigenPeso,
} from '@/domain/patient/weightOrigin';

export default function MedicamentosScreen() {
  const parametros =
  useLocalSearchParams<{
    peso: string;
    origenPeso?: OrigenPeso;
  }>();

  const peso = Number(
    parametros.peso
  );

  const origenPeso: OrigenPeso =
    parametros.origenPeso ??
    'medido';

  const [busqueda, setBusqueda] = useState('');

  const medicamentos = calcularMedicamentos(peso);

  const medicamentosFiltrados =
    medicamentos.filter((medicamento) =>
      medicamento.nombre
        .toLowerCase()
        .includes(busqueda.toLowerCase())
    );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.contenido}>

        <Text style={styles.titulo}>
          Medicamentos
        </Text>

        <PesoPacienteBanner
          pesoKg={peso}
          origenPeso={origenPeso}
        />

        <TextInput
          style={styles.buscador}
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar medicamento..."
        />

        {medicamentosFiltrados.map((medicamento) => (
          <View
            key={medicamento.nombre}
            style={styles.tarjeta}
          >
            <Text style={styles.nombre}>
              {medicamento.nombre}
            </Text>

            <Text style={styles.dosisPrincipal}>
              {medicamento.dosisTotal.toFixed(3)}{' '}
              {medicamento.unidad}
            </Text>

            <Text style={styles.detalle}>
              Dosis: {medicamento.dosisPorKg}{' '}
              {medicamento.unidad}/kg
            </Text>

            <Text style={styles.detalle}>
              Preparación: {medicamento.preparacion}
            </Text>

            <Text style={styles.detalle}>
              Concentración registrada:{' '}
              {medicamento.concentracion}{' '}
              {medicamento.unidad}/ml
            </Text>

            <Text style={styles.volumen}>
              Volumen: {medicamento.volumenMl.toFixed(2)} ml
            </Text>

            {medicamento.requiereConfirmacionUnidad && (
              <Text style={styles.advertenciaClinica}>
                ⚠️ Unidad reproducida exactamente desde la Hoja de PARO.
              </Text>
            )}

            {medicamento.observacion && (
              <Text style={styles.observacion}>
                {medicamento.observacion}
              </Text>
            )}
          </View>
        ))}

        <Pressable
          style={styles.botonVolver}
          onPress={() => router.back()}
        >
          <Text style={styles.textoBoton}>
            VOLVER A REANIMACIÓN
          </Text>
        </Pressable>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  advertenciaClinica: {
  fontSize: 13,
  fontWeight: '600',
  marginTop: 8,
  },

  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },

  contenido: {
    padding: 24,
    paddingTop: 60,
  },

  titulo: {
    fontSize: 28,
    fontWeight: '700',
  },

 

  buscador: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#B8C0CC',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 16,
    marginBottom: 20,
  },

  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    marginBottom: 14,
  },

  nombre: {
    fontSize: 20,
    fontWeight: '700',
  },

  dosisPrincipal: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 8,
  },

  detalle: {
    fontSize: 15,
    marginTop: 5,
    color: '#555555',
  },

  volumen: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
  },

  pendiente: {
    fontSize: 14,
    marginTop: 8,
    color: '#8A6500',
    fontWeight: '600',
  },

  observacion: {
    fontSize: 13,
    color: '#666666',
    marginTop: 10,
  },

  tituloPendientes: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 22,
    marginBottom: 12,
  },

  tarjetaPendiente: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  },

  pendienteNombre: {
    fontSize: 17,
    fontWeight: '700',
  },

  pendienteTexto: {
    fontSize: 14,
    color: '#666666',
    marginTop: 4,
  },

  botonVolver: {
    borderWidth: 1,
    borderColor: '#1565C0',
    borderRadius: 12,
    paddingVertical: 15,
    marginTop: 24,
  },

  textoBoton: {
    color: '#1565C0',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 16,
  },
});