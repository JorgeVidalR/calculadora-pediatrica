import {
  router,
  useLocalSearchParams,
} from 'expo-router';

import {
  useState,
} from 'react';

import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  deserializarAlergias,
} from '@/domain/patient/allergies';

import {
  obtenerPesoDesdeParametro,
} from '@/domain/patient/routeWeight';

import PesoInvalidoScreen
  from '@/components/PesoInvalidoScreen';

import type {
  OrigenPeso,
} from '@/domain/patient/weightOrigin';

// ==================================================
// PANTALLA
// ==================================================

export default function FinalizarConsultaScreen() {

  const parametros =
    useLocalSearchParams<{
      peso?: string | string[];
      origenPeso?: OrigenPeso;
      alergias?: string | string[];
      fuentePeso?: string | string[];
      moduloEquipamiento?: string | string[];
      moduloMedicamentos?: string | string[];
      moduloInfusiones?: string | string[];
    }>();

  // ==================================================
  // DATOS
  // ==================================================

  const peso =
    obtenerPesoDesdeParametro(
      parametros.peso
    );

  const origenPeso:
    OrigenPeso =
      parametros.origenPeso ??
      'medido';

  const alergias =
    deserializarAlergias(
      parametros.alergias
    );

  function obtenerParametro(
    valor?:
      string | string[]
  ): string {

    if (
      Array.isArray(
        valor
      )
    ) {
      return valor[0] ?? '';
    }

    return valor ?? '';
  }

  const fuentePeso =
    obtenerParametro(
      parametros.fuentePeso
    );

  const usoEquipamiento =
    obtenerParametro(
      parametros.moduloEquipamiento
    ) === '1';

  const usoMedicamentos =
    obtenerParametro(
      parametros.moduloMedicamentos
    ) === '1';

  const usoInfusiones =
    obtenerParametro(
      parametros.moduloInfusiones
    ) === '1';

  // ==================================================
  // FECHA
  // ==================================================

  const [
    fechaConsulta,
  ] =
    useState(
      () =>
        new Date()
    );

  // ==================================================
  // PESO INVÁLIDO
  // ==================================================

  if (
    peso === null
  ) {
    return (
      <PesoInvalidoScreen />
    );
  }

  // ==================================================
  // MÓDULOS UTILIZADOS
  // ==================================================

  const modulosUtilizados =
    [
      'Reanimación',

      usoEquipamiento
        ? 'Equipamiento'
        : null,

      usoMedicamentos
        ? 'Medicamentos'
        : null,

      usoInfusiones
        ? 'Infusiones continuas'
        : null,
    ].filter(
      (
        modulo
      ): modulo is string =>
        modulo !== null
    );

  // ==================================================
  // FINALIZAR
  // ==================================================

  const finalizarConsulta =
    () => {

      Alert.alert(
        'Finalizar consulta',
        '¿Desea cerrar esta consulta en la calculadora?',
        [
          {
            text:
              'Cancelar',

            style:
              'cancel',
          },

          {
            text:
              'Finalizar',

            onPress:
              () => {

                router.dismissAll();
              },
          },
        ]
      );
    };

  // ==================================================
  // INTERFAZ
  // ==================================================

  return (
    <SafeAreaView
      style={
        styles.container
      }
    >

      <ScrollView
        contentContainerStyle={
          styles.contenido
        }
      >

        <View
          style={
            styles.headerClinico
          }
        >
          <Text
            style={
              styles.contextoTitulo
            }
          >
            CIERRE DE CONSULTA
          </Text>

          <Text
            style={
              styles.titulo
            }
          >
            Resumen de consulta
          </Text>

          <Text
            style={
              styles.subtitulo
            }
          >
            Revisa los datos antes de cerrar el flujo clínico.
          </Text>
        </View>

        {/* ======================================== */}
        {/* DATOS UTILIZADOS */}
        {/* ======================================== */}

        <View
          style={
            styles.tarjeta
          }
        >

          <Text
            style={
              styles.tarjetaTitulo
            }
          >
            Datos utilizados
          </Text>

          <View
            style={
              styles.fila
            }
          >

            <Text
              style={
                styles.etiqueta
              }
            >
              Peso
            </Text>

            <Text
              style={
                styles.valorPeso
              }
            >
              {peso} kg
            </Text>

          </View>

          <View
            style={
              styles.fila
            }
          >

            <Text
              style={
                styles.etiqueta
              }
            >
              Origen del peso
            </Text>

            <Text
              style={
                origenPeso ===
                  'estimado'
                  ? styles.valorEstimado
                  : styles.valor
              }
            >
              {
                origenPeso ===
                  'estimado'
                  ? 'Peso estimado'
                  : 'Peso medido'
              }
            </Text>

          </View>

          {
            origenPeso ===
              'estimado' &&
            fuentePeso.trim() !==
              '' &&
            (
              <View
                style={
                  styles.fila
                }
              >

                <Text
                  style={
                    styles.etiqueta
                  }
                >
                  Fuente de estimación
                </Text>

                <Text
                  style={
                    styles.valor
                  }
                >
                  {fuentePeso}
                </Text>

              </View>
            )
          }

          <View
            style={
              styles.filaUltima
            }
          >

            <Text
              style={
                styles.etiqueta
              }
            >
              Fecha y hora
            </Text>

            <Text
              style={
                styles.valor
              }
            >
              {
                fechaConsulta.toLocaleString(
                  'es-CL'
                )
              }
            </Text>

          </View>

        </View>

        {/* ======================================== */}
        {/* ALERGIAS */}
        {/* ======================================== */}

        <View
          style={
            styles.tarjeta
          }
        >

          <Text
            style={
              styles.tarjetaTitulo
            }
          >
            Alergias registradas
          </Text>

          {
            alergias.length >
              0
              ? (
                alergias.map(
                  (
                    alergia,
                    indice
                  ) => (

                    <View
                      key={
                        `${alergia}-${indice}`
                      }
                      style={
                        styles.alergia
                      }
                    >

                      <Text
                        style={
                          styles.alergiaIcono
                        }
                      >
                        ⚠
                      </Text>

                      <Text
                        style={
                          styles.alergiaTexto
                        }
                      >
                        {alergia}
                      </Text>

                    </View>
                  )
                )
              )

              : (
                <Text
                  style={
                    styles.sinDatos
                  }
                >
                  No se registraron alergias
                  para esta consulta.
                </Text>
              )
          }

        </View>

        {/* ======================================== */}
        {/* MÓDULOS */}
        {/* ======================================== */}

        <View
          style={
            styles.tarjeta
          }
        >

          <Text
            style={
              styles.tarjetaTitulo
            }
          >
            Módulos utilizados
          </Text>

          {
            modulosUtilizados.map(
              modulo => (

                <View
                  key={
                    modulo
                  }
                  style={
                    styles.moduloFila
                  }
                >

                  <Text
                    style={
                      styles.moduloCheck
                    }
                  >
                    ✓
                  </Text>

                  <Text
                    style={
                      styles.moduloTexto
                    }
                  >
                    {modulo}
                  </Text>

                </View>
              )
            )
          }

        </View>

        {/* ======================================== */}
        {/* NOTA */}
        {/* ======================================== */}

        <View
          style={
            styles.nota
          }
        >

          <Text
            style={
              styles.notaTitulo
            }
          >
            Resumen de la calculadora
          </Text>

          <Text
            style={
              styles.notaTexto
            }
          >
            Este resumen corresponde al uso de la Calculadora Pediátrica durante esta consulta. No reemplaza la ficha clínica ni constituye el registro completo de la atención.
          </Text>

        </View>

        {/* ======================================== */}
        {/* FINALIZAR */}
        {/* ======================================== */}

        <Pressable
          style={
            styles.botonFinalizar
          }
          onPress={
            finalizarConsulta
          }
        >

          <Text
            style={
              styles.textoFinalizar
            }
          >
            FINALIZAR CONSULTA
          </Text>

        </Pressable>

        {/* ======================================== */}
        {/* VOLVER */}
        {/* ======================================== */}

        <Pressable
          style={
            styles.botonVolver
          }
          onPress={() =>
            router.back()
          }
        >

          <Text
            style={
              styles.textoVolver
            }
          >
            VOLVER A REANIMACIÓN
          </Text>

        </Pressable>

      </ScrollView>

    </SafeAreaView>
  );
}

// ==================================================
// ESTILOS
// ==================================================

const styles =
  StyleSheet.create({

    container: {
      flex: 1,
      backgroundColor:
        '#EEF2F6',
    },

    contenido: {
      paddingHorizontal: 18,
      paddingTop: 28,
      paddingBottom: 48,
    },

    // ==================================================
    // ENCABEZADO
    // ==================================================

    headerClinico: {
      backgroundColor:
        '#0F4C81',
      borderRadius: 18,
      paddingHorizontal: 18,
      paddingVertical: 18,
      marginBottom: 14,
    },

    contextoTitulo: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.4,
      color: '#CFE4F7',
      marginBottom: 5,
    },

    titulo: {
      fontSize: 27,
      fontWeight: '800',
      color: '#FFFFFF',
      marginBottom: 5,
    },

    subtitulo: {
      fontSize: 12,
      lineHeight: 17,
      color: '#DCEAF6',
      maxWidth: '92%',
    },

    // ==================================================
    // TARJETAS
    // ==================================================

    tarjeta: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 16,
      padding: 14,
      marginBottom: 12,
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
    },

    tarjetaTitulo: {
      fontSize: 16,
      fontWeight: '800',
      color: '#17202A',
      marginBottom: 9,
    },

    fila: {
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor:
        '#EEF2F6',
    },

    filaUltima: {
      paddingTop: 8,
    },

    etiqueta: {
      fontSize: 10,
      fontWeight: '800',
      color: '#667085',
      marginBottom: 2,
      letterSpacing: 0.2,
    },

    valor: {
      fontSize: 13,
      fontWeight: '700',
      color: '#344054',
    },

    valorPeso: {
      fontSize: 25,
      lineHeight: 29,
      fontWeight: '800',
      color: '#0F4C81',
    },

    valorEstimado: {
      alignSelf: 'flex-start',
      fontSize: 11,
      fontWeight: '800',
      color: '#7A5700',
      backgroundColor:
        '#FFF1C7',
      borderRadius: 20,
      paddingHorizontal: 8,
      paddingVertical: 4,
    },

    sinDatos: {
      fontSize: 11,
      lineHeight: 16,
      color: '#667085',
    },

    // ==================================================
    // ALERGIAS
    // ==================================================

    alergia: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor:
        '#FFF1F0',
      borderRadius: 9,
      borderLeftWidth: 4,
      borderLeftColor:
        '#B42318',
      padding: 9,
      marginTop: 6,
    },

    alergiaIcono: {
      fontSize: 13,
      marginRight: 7,
      color: '#9A2C25',
    },

    alergiaTexto: {
      flex: 1,
      fontSize: 12,
      fontWeight: '800',
      color: '#9A2C25',
    },

    // ==================================================
    // MÓDULOS
    // ==================================================

    moduloFila: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 7,
      backgroundColor:
        '#F8FAFC',
      borderRadius: 9,
      paddingHorizontal: 9,
      paddingVertical: 7,
    },

    moduloCheck: {
      width: 21,
      fontSize: 13,
      fontWeight: '800',
      color: '#1F7A4D',
    },

    moduloTexto: {
      flex: 1,
      fontSize: 11,
      fontWeight: '700',
      color: '#344054',
    },

    // ==================================================
    // NOTA
    // ==================================================

    nota: {
      backgroundColor:
        '#F4F9FE',
      borderRadius: 12,
      borderLeftWidth: 4,
      borderLeftColor:
        '#6A9BC4',
      padding: 11,
      marginTop: 1,
      marginBottom: 16,
    },

    notaTitulo: {
      fontSize: 11,
      fontWeight: '800',
      color: '#0F4C81',
    },

    notaTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#59636E',
      marginTop: 4,
    },

    // ==================================================
    // ACCIONES
    // ==================================================

    botonFinalizar: {
      backgroundColor:
        '#1F7A4D',
      borderRadius: 12,
      paddingVertical: 14,
      borderWidth: 1,
      borderColor:
        '#17613C',
    },

    textoFinalizar: {
      color: '#FFFFFF',
      textAlign: 'center',
      fontWeight: '800',
      fontSize: 13,
      letterSpacing: 0.3,
    },

    botonVolver: {
      marginTop: 10,
      borderWidth: 1,
      borderColor:
        '#C8D6E5',
      borderRadius: 12,
      paddingVertical: 12,
      backgroundColor:
        '#FFFFFF',
    },

    textoVolver: {
      color: '#344054',
      textAlign: 'center',
      fontWeight: '700',
      fontSize: 12,
    },
  });
