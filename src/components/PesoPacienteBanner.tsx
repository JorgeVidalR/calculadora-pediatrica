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

  // ------------------------------------------------
  // ESTADOS DEL PESO
  // ------------------------------------------------

  const esEstimado =
    origenPeso === 'estimado';

  const pesoSobre30 =
    pesoKg > 30;

  // ------------------------------------------------
  // INTERFAZ
  // ------------------------------------------------

  return (
    <View
      style={
        styles.container
      }
    >

      <Text
        style={
          styles.label
        }
      >
        Peso del paciente
      </Text>

      <Text
        style={
          styles.peso
        }
      >
        {pesoKg} kg
      </Text>

      {/* ======================================== */}
      {/* PESO ESTIMADO */}
      {/* ======================================== */}

      {esEstimado && (
        <View
          style={
            styles.advertenciaEstimado
          }
        >

          <Text
            style={
              styles.advertenciaEstimadoTitulo
            }
          >
            ⚠ PESO ESTIMADO
          </Text>

          <Text
            style={
              styles.advertenciaEstimadoTexto
            }
          >
            Los cálculos utilizan un peso
            de referencia estimado y no
            un peso medido directamente
            al paciente.
          </Text>

        </View>
      )}

      {/* ======================================== */}
      {/* PESO SOBRE 30 KG */}
      {/* ======================================== */}

      {pesoSobre30 && (
        <View
          style={
            styles.advertenciaPesoAlto
          }
        >

          <Text
            style={
              styles.advertenciaPesoAltoTitulo
            }
          >
            ⚠ PESO SOBRE 30 KG
          </Text>

          <Text
            style={
              styles.advertenciaPesoAltoTexto
            }
          >
            El peso supera el rango
            pediátrico habitual de hasta
            30 kg definido actualmente en
            la aplicación.
          </Text>

          <Text
            style={
              styles.advertenciaPesoAltoDetalle
            }
          >
            El valor puede seguir
            utilizándose y los cálculos
            no serán bloqueados.
          </Text>

        </View>
      )}

    </View>
  );
}

// ==================================================
// ESTILOS
// ==================================================

const styles =
  StyleSheet.create({

    container: {
      backgroundColor:
        '#FFFFFF',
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

    // ------------------------------------------------
    // PESO ESTIMADO
    // ------------------------------------------------

    advertenciaEstimado: {
      backgroundColor:
        '#FFF3CD',
      borderRadius: 10,
      padding: 14,
      marginTop: 14,
      borderWidth: 1,
      borderColor:
        '#FFE69C',
    },

    advertenciaEstimadoTitulo: {
      fontSize: 15,
      fontWeight: '700',
      marginBottom: 5,
      color: '#664D03',
    },

    advertenciaEstimadoTexto: {
      fontSize: 13,
      lineHeight: 19,
      color: '#664D03',
    },

    // ------------------------------------------------
    // PESO SOBRE 30 KG
    // ------------------------------------------------

    advertenciaPesoAlto: {
      backgroundColor:
        '#FDECEC',
      borderRadius: 10,
      padding: 14,
      marginTop: 12,
      borderWidth: 1,
      borderColor:
        '#F5B7B1',
    },

    advertenciaPesoAltoTitulo: {
      fontSize: 15,
      fontWeight: '700',
      marginBottom: 5,
      color: '#842029',
    },

    advertenciaPesoAltoTexto: {
      fontSize: 13,
      lineHeight: 19,
      color: '#842029',
    },

    advertenciaPesoAltoDetalle: {
      fontSize: 12,
      lineHeight: 18,
      color: '#842029',
      marginTop: 5,
    },
  });