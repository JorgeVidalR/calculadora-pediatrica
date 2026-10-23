import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type {
  OrigenPeso,
} from '@/domain/patient/weightOrigin';

interface Props {
  pesoKg: number;
  origenPeso: OrigenPeso;
}

export default function PesoPacienteBanner({
  pesoKg,
  origenPeso,
}: Props) {
  const esEstimado =
    origenPeso === 'estimado';

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        Peso del paciente
      </Text>

      <Text style={styles.peso}>
        {pesoKg} kg
      </Text>

      {esEstimado && (
        <View style={styles.advertencia}>
          <Text style={styles.advertenciaTitulo}>
            ⚠ PESO ESTIMADO
          </Text>

          <Text style={styles.advertenciaTexto}>
            Los cálculos utilizan un peso
            estimado y no un peso medido
            directamente.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    color: '#666666',
  },

  peso: {
    fontSize: 30,
    fontWeight: '700',
    marginTop: 4,
  },

  advertencia: {
    backgroundColor: '#FFF3CD',
    borderRadius: 10,
    padding: 14,
    marginTop: 14,
  },

  advertenciaTitulo: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 5,
  },

  advertenciaTexto: {
    fontSize: 13,
    lineHeight: 19,
    color: '#555555',
  },
});