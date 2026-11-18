import React, {
  useMemo,
  useState,
} from 'react';

import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  alergiaYaRegistrada,
  obtenerSugerenciasAlergia,
} from '@/domain/patient/allergyCatalog';

interface Props {
  alergias: string[];

  onAgregarAlergia: (
    alergia: string
  ) => void;
}

export default function AlergiaAutocomplete({
  alergias,
  onAgregarAlergia,
}: Props) {

  const [
    texto,
    setTexto,
  ] =
    useState('');

  // ==================================================
  // TEXTO LIMPIO
  // ==================================================

  const textoLimpio =
    texto.trim();

  // ==================================================
  // SUGERENCIAS
  // ==================================================

  const sugerencias =
    useMemo(
      () =>
        obtenerSugerenciasAlergia(
          texto,
          alergias
        ),
      [
        texto,
        alergias,
      ]
    );

  // ==================================================
  // VALIDACIONES
  // ==================================================

  const puedeAgregar =
    textoLimpio.length > 0 &&
    !alergiaYaRegistrada(
      textoLimpio,
      alergias
    );

  const esDuplicada =
    textoLimpio.length > 0 &&
    alergiaYaRegistrada(
      textoLimpio,
      alergias
    );

  // ==================================================
  // AGREGAR
  // ==================================================

  function agregar(
    alergia: string
  ) {

    const alergiaLimpia =
      alergia.trim();

    if (
      alergiaLimpia.length === 0
    ) {
      return;
    }

    if (
      alergiaYaRegistrada(
        alergiaLimpia,
        alergias
      )
    ) {
      return;
    }

    onAgregarAlergia(
      alergiaLimpia
    );

    setTexto('');
  }

  // ==================================================
  // INTERFAZ
  // ==================================================

  return (
    <View
      style={
        styles.container
      }
    >

      <Text
        style={
          styles.titulo
        }
      >
        Alergias
      </Text>

      <Text
        style={
          styles.descripcion
        }
      >
        Escribe el nombre de un medicamento
        o registra una alergia manualmente.
      </Text>

      <TextInput
        style={
          styles.input
        }
        value={
          texto
        }
        onChangeText={
          setTexto
        }
        placeholder="Ej.: Midazolam"
        autoCapitalize="sentences"
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={() => {

          if (
            puedeAgregar
          ) {
            agregar(
              textoLimpio
            );
          }

        }}
      />

      {/* ================================================== */}
      {/* SUGERENCIAS */}
      {/* ================================================== */}

      {
        sugerencias.length > 0 &&
        (
          <View
            style={
              styles.sugerenciasContainer
            }
          >

            <Text
              style={
                styles.sugerenciasTitulo
              }
            >
              SUGERENCIAS
            </Text>

            {
              sugerencias.map(
                sugerencia => (

                  <Pressable
                    key={
                      sugerencia
                    }
                    style={
                      styles.sugerencia
                    }
                    onPress={() =>
                      agregar(
                        sugerencia
                      )
                    }
                  >

                    <Text
                      style={
                        styles.sugerenciaTexto
                      }
                    >
                      {sugerencia}
                    </Text>

                    <Text
                      style={
                        styles.sugerenciaAgregar
                      }
                    >
                      + AGREGAR
                    </Text>

                  </Pressable>
                )
              )
            }

          </View>
        )
      }

      {/* ================================================== */}
      {/* DUPLICADO */}
      {/* ================================================== */}

      {
        esDuplicada &&
        (
          <View
            style={
              styles.duplicadoContainer
            }
          >

            <Text
              style={
                styles.duplicadoTexto
              }
            >
              Esta alergia ya fue registrada.
            </Text>

          </View>
        )
      }

      {/* ================================================== */}
      {/* TEXTO LIBRE */}
      {/* ================================================== */}

      {
        puedeAgregar &&
        (
          <Pressable
            style={
              styles.botonAgregarManual
            }
            onPress={() =>
              agregar(
                textoLimpio
              )
            }
          >

            <Text
              style={
                styles.botonAgregarManualTexto
              }
            >
              + AGREGAR "{textoLimpio}"
            </Text>

          </Pressable>
        )
      }

      <Text
        style={
          styles.nota
        }
      >
        Las sugerencias solo facilitan el
        registro. La aplicación no infiere
        alergias cruzadas ni recomienda
        medicamentos alternativos.
      </Text>

    </View>
  );
}

// ==================================================
// ESTILOS
// ==================================================

const styles =
  StyleSheet.create({

    container: {
      marginTop: 20,
      marginBottom: 20,
    },

    titulo: {
      fontSize: 18,
      fontWeight: '700',
      color: '#1F2937',
    },

    descripcion: {
      fontSize: 13,
      lineHeight: 19,
      color: '#667085',
      marginTop: 4,
      marginBottom: 10,
    },

    input: {
      backgroundColor: '#FFFFFF',
      borderWidth: 1,
      borderColor: '#B8C0CC',
      borderRadius: 12,
      paddingHorizontal: 15,
      paddingVertical: 13,
      fontSize: 16,
      color: '#111111',
    },

    sugerenciasContainer: {
      backgroundColor: '#FFFFFF',
      borderWidth: 1,
      borderColor: '#DDE3EA',
      borderRadius: 12,
      marginTop: 6,
      overflow: 'hidden',
    },

    sugerenciasTitulo: {
      fontSize: 10,
      fontWeight: '700',
      color: '#667085',
      paddingHorizontal: 14,
      paddingTop: 10,
      paddingBottom: 6,
    },

    sugerencia: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderTopWidth: 1,
      borderTopColor: '#EEF2F6',
    },

    sugerenciaTexto: {
      flex: 1,
      fontSize: 15,
      fontWeight: '600',
      color: '#1F2937',
    },

    sugerenciaAgregar: {
      fontSize: 10,
      fontWeight: '700',
      color: '#1565C0',
      marginLeft: 12,
    },

    duplicadoContainer: {
      backgroundColor: '#FFF3CD',
      borderWidth: 1,
      borderColor: '#FFE69C',
      borderRadius: 8,
      padding: 10,
      marginTop: 8,
    },

    duplicadoTexto: {
      fontSize: 12,
      fontWeight: '600',
      color: '#664D03',
    },

    botonAgregarManual: {
      borderWidth: 1,
      borderColor: '#1565C0',
      borderRadius: 10,
      paddingVertical: 11,
      paddingHorizontal: 14,
      marginTop: 8,
    },

    botonAgregarManualTexto: {
      fontSize: 12,
      fontWeight: '700',
      color: '#1565C0',
      textAlign: 'center',
    },

    nota: {
      fontSize: 11,
      lineHeight: 16,
      color: '#777777',
      marginTop: 9,
    },
  });