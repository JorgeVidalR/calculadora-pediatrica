import {
  router,
  useFocusEffect,
} from 'expo-router';

import {
  useSQLiteContext,
} from 'expo-sqlite';

import {
  useCallback,
  useState,
} from 'react';

import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  validarPeso,
} from '../domain/patient/weight';

import {
  limpiarAlergias,
  serializarAlergias,
} from '../domain/patient/allergies';

import {
  eliminarHistorial,
  guardarConsulta,
  obtenerUltimasConsultas,
} from '../data/history/historyRepository';

import type {
  ConsultaReciente,
} from '../data/history/historyRepository';

import AlergiaAutocomplete
  from '@/components/AlergiaAutocomplete';

// ==================================================
// PANTALLA INICIAL
// ==================================================

export default function InicioScreen() {

  // ==================================================
  // PESO
  // ==================================================

  const [
    peso,
    setPeso,
  ] =
    useState('');

  // ==================================================
  // ALERGIAS
  // ==================================================

  const [
    alergias,
    setAlergias,
  ] =
    useState<string[]>([]);

  // ==================================================
  // BASE DE DATOS
  // ==================================================

  const db =
    useSQLiteContext();

  // ==================================================
  // HISTORIAL
  // ==================================================

  const [
    historial,
    setHistorial,
  ] =
    useState<
      ConsultaReciente[]
    >([]);

  // ==================================================
  // CARGAR HISTORIAL
  // ==================================================

  const cargarHistorial =
    useCallback(
      async () => {

        try {

          const consultas =
            await obtenerUltimasConsultas(
              db
            );

          setHistorial(
            consultas
          );

        } catch (error) {

          console.error(
            'Error cargando historial:',
            error
          );
        }
      },
      [
        db,
      ]
    );

  // ==================================================
  // RECARGAR HISTORIAL AL VOLVER A LA PANTALLA
  // ==================================================

  useFocusEffect(
    useCallback(
      () => {

        void cargarHistorial();

      },
      [
        cargarHistorial,
      ]
    )
  );

  // ==================================================
  // AGREGAR ALERGIA
  // ==================================================

  const agregarAlergia =
    (
      nuevaAlergia:
        string
    ) => {

      const alergiaLimpia =
        nuevaAlergia.trim();

      if (
        alergiaLimpia === ''
      ) {
        return;
      }

      setAlergias(
        (
          actuales
        ) =>
          limpiarAlergias([
            ...actuales,
            alergiaLimpia,
          ])
      );
    };

  // ==================================================
  // ELIMINAR ALERGIA
  // ==================================================

  const eliminarAlergia =
    (
      indice:
        number
    ) => {

      setAlergias(
        (
          actuales
        ) =>
          actuales.filter(
            (
              _,
              index
            ) =>
              index !==
              indice
          )
      );
    };

  // ==================================================
  // IR A REANIMACIÓN CON PESO MEDIDO
  // ==================================================

  const irAReanimacion =
    async (
      pesoNumero:
        number
    ) => {

      try {

        // ------------------------------------------
        // GUARDAR CONSULTA
        // ------------------------------------------

        await guardarConsulta(
          db,
          pesoNumero,
          'medido',
          alergias
        );

        await cargarHistorial();

      } catch (error) {

        // El historial no debe bloquear
        // el funcionamiento clínico.

        console.error(
          'No se pudo guardar la consulta:',
          error
        );
      }

      // ------------------------------------------
      // SERIALIZAR ALERGIAS
      // ------------------------------------------

      const alergiasSerializadas =
        serializarAlergias(
          alergias
        );

      // ------------------------------------------
      // IR A REANIMACIÓN
      // ------------------------------------------

      router.push({
        pathname:
          '/reanimacion',

        params: {
          peso:
            pesoNumero.toString(),

          origenPeso:
            'medido',

          alergias:
            alergiasSerializadas,
        },
      });
    };

  // ==================================================
  // ABRIR CONSULTA DEL HISTORIAL
  // ==================================================

  const abrirConsultaHistorial =
    (
      consulta:
        ConsultaReciente
    ) => {

      router.push({
        pathname:
          '/reanimacion',

        params: {
          peso:
            consulta.pesoKg.toString(),

          origenPeso:
            consulta.origenPeso,

          alergias:
            serializarAlergias(
              consulta.alergias
            ),
        },
      });
    };

  // ==================================================
  // IR AL ESTIMADOR DE PESO
  // ==================================================

  const irAEstimarPeso =
    () => {

      router.push({
        pathname:
          '/estimar-peso',

        params: {
          alergias:
            serializarAlergias(
              alergias
            ),
        },
      });
    };

  // ==================================================
  // BORRAR HISTORIAL
  // ==================================================

  const confirmarEliminarHistorial =
    () => {

      Alert.alert(
        'Borrar historial',
        '¿Desea eliminar todas las consultas recientes?',
        [
          {
            text:
              'Cancelar',

            style:
              'cancel',
          },

          {
            text:
              'Borrar',

            style:
              'destructive',

            onPress:
              async () => {

                try {

                  await eliminarHistorial(
                    db
                  );

                  await cargarHistorial();

                } catch (error) {

                  console.error(
                    'No se pudo borrar el historial:',
                    error
                  );
                }
              },
          },
        ]
      );
    };

  // ==================================================
  // VALIDAR PESO Y CONTINUAR
  // ==================================================

  const continuar =
    () => {

      const resultado =
        validarPeso(
          peso
        );

      // --------------------------------------------
      // PESO INVÁLIDO
      // --------------------------------------------

      if (
        !resultado.valido
      ) {

        Alert.alert(
          'Peso inválido',
          resultado.mensaje ??
            'Ingrese un peso válido.'
        );

        return;
      }

      const pesoNumero =
        resultado.pesoKg!;

      // --------------------------------------------
      // PESO SOBRE 30 KG
      // --------------------------------------------

      if (
        resultado.requiereConfirmacion
      ) {

        Alert.alert(
          'Peso superior al rango habitual',
          'El peso ingresado es de ' +
            pesoNumero +
            ' kg y supera los 30 kg definidos como rango pediátrico habitual. Verifique el dato antes de continuar.',
          [
            {
              text:
                'Cancelar',

              style:
                'cancel',
            },

            {
              text:
                'Continuar',

              onPress:
                () => {

                  void irAReanimacion(
                    pesoNumero
                  );
                },
            },
          ]
        );

        return;
      }

      // --------------------------------------------
      // PESO DENTRO DEL RANGO
      // --------------------------------------------

      void irAReanimacion(
        pesoNumero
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
        keyboardShouldPersistTaps="handled"
      >

        {/* ======================================== */}
        {/* TÍTULO */}
        {/* ======================================== */}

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
            SOPORTE CLÍNICO PEDIÁTRICO
          </Text>

          <Text
            style={
              styles.titulo
            }
          >
            Calculadora Pediátrica
          </Text>

          <Text
            style={
              styles.subtitulo
            }
          >
            Ingresa los datos iniciales del paciente para comenzar.
          </Text>
        </View>

        {/* ======================================== */}
        {/* PESO */}
        {/* ======================================== */}

        <View
          style={
            styles.pesoContainer
          }
        >
          <Text
            style={
              styles.seccionTitulo
            }
          >
            Peso del paciente
          </Text>

          <Text
            style={
              styles.seccionDescripcion
            }
          >
            Ingresa el peso medido. Si no está disponible, puedes estimarlo.
          </Text>

          <View
            style={
              styles.filaPeso
            }
          >

            <TextInput
              style={
                styles.input
              }
              value={
                peso
              }
              onChangeText={
                setPeso
              }
              placeholder="Ej: 12.5"
              keyboardType="decimal-pad"
            />

            <View
              style={
                styles.unidadContainer
              }
            >
              <Text
                style={
                  styles.unidad
                }
              >
                kg
              </Text>
            </View>

          </View>
        </View>

        {/* ======================================== */}
        {/* ALERGIAS */}
        {/* ======================================== */}

        <View
          style={
            styles.alergiasContainer
          }
        >

          {/* ====================================== */}
          {/* AUTOCOMPLETADO */}
          {/* ====================================== */}

          <AlergiaAutocomplete
            alergias={
              alergias
            }
            onAgregarAlergia={
              agregarAlergia
            }
          />

          {/* -------------------------------------- */}
          {/* SIN ALERGIAS */}
          {/* -------------------------------------- */}

          {
            alergias.length ===
              0 &&
            (
              <Text
                style={
                  styles.sinAlergias
                }
              >
                No hay alergias
                registradas para esta
                consulta.
              </Text>
            )
          }

          {/* -------------------------------------- */}
          {/* LISTA DE ALERGIAS */}
          {/* -------------------------------------- */}

          {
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
                    styles.alergiaItem
                  }
                >

                  <View
                    style={
                      styles.alergiaInformacion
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
                        styles.alergiaNombre
                      }
                    >
                      {alergia}
                    </Text>

                  </View>

                  <Pressable
                    style={
                      styles.botonEliminarAlergia
                    }
                    onPress={() =>
                      eliminarAlergia(
                        indice
                      )
                    }
                  >

                    <Text
                      style={
                        styles.textoEliminarAlergia
                      }
                    >
                      ELIMINAR
                    </Text>

                  </Pressable>

                </View>
              )
            )
          }

          {/* -------------------------------------- */}
          {/* ACLARACIÓN */}
          {/* -------------------------------------- */}

          <View
            style={
              styles.notaAlergias
            }
          >

            <Text
              style={
                styles.notaAlergiasTexto
              }
            >
              Se comparan coincidencias directas. No se infieren alergias cruzadas ni alternativas terapéuticas.
            </Text>

          </View>

        </View>

        {/* ======================================== */}
        {/* CONTINUAR */}
        {/* ======================================== */}

        <Pressable
          style={
            styles.boton
          }
          onPress={
            continuar
          }
        >

          <Text
            style={
              styles.textoBoton
            }
          >
            CONTINUAR
          </Text>

        </Pressable>

        {/* ======================================== */}
        {/* PESO DESCONOCIDO */}
        {/* ======================================== */}

        <Pressable
          style={
            styles.botonPesoDesconocido
          }
          onPress={
            irAEstimarPeso
          }
        >

          <Text
            style={
              styles.textoPesoDesconocido
            }
          >
            NO CONOZCO EL PESO
          </Text>

        </Pressable>

        {/* ======================================== */}
        {/* HISTORIAL */}
        {/* ======================================== */}

        {
          historial.length >
            0 &&
          (
            <View
              style={
                styles.historialContainer
              }
            >

              <Text
                style={
                  styles.historialTitulo
                }
              >
                Consultas recientes
              </Text>

              <Text
                style={
                  styles.historialDescripcion
                }
              >
                Últimas consultas realizadas
              </Text>

              {/* ------------------------------------ */}
              {/* BORRAR HISTORIAL */}
              {/* ------------------------------------ */}

              <Pressable
                style={
                  styles.botonBorrarHistorial
                }
                onPress={
                  confirmarEliminarHistorial
                }
              >

                <Text
                  style={
                    styles.textoBorrarHistorial
                  }
                >
                  BORRAR HISTORIAL
                </Text>

              </Pressable>

              {/* ------------------------------------ */}
              {/* CONSULTAS */}
              {/* ------------------------------------ */}

              {
                historial.map(
                  (
                    consulta
                  ) => {

                    const esEstimado =
                      consulta.origenPeso ===
                      'estimado';

                    const sobre30 =
                      consulta.pesoKg >
                      30;

                    return (
                      <Pressable
                        key={
                          consulta.id
                        }
                        style={
                          styles.consulta
                        }
                        onPress={() =>
                          abrirConsultaHistorial(
                            consulta
                          )
                        }
                      >

                        <View
                          style={
                            styles.consultaInformacion
                          }
                        >

                          <Text
                            style={
                              styles.consultaPeso
                            }
                          >
                            {
                              consulta.pesoKg
                            }{' '}
                            kg
                          </Text>

                          <Text
                            style={
                              esEstimado
                                ? styles.consultaOrigenEstimado
                                : styles.consultaOrigen
                            }
                          >
                            {
                              esEstimado
                                ? '⚠ Peso estimado'
                                : 'Peso medido'
                            }
                          </Text>

                          {
                            sobre30 &&
                            (
                              <Text
                                style={
                                  styles.consultaPesoAlto
                                }
                              >
                                ⚠ Sobre 30 kg
                              </Text>
                            )
                          }

                          {
                            consulta.alergias.length >
                              0 &&
                            (
                              <Text
                                style={
                                  styles.consultaAlergias
                                }
                              >
                                ⚠ {
                                  consulta.alergias.length
                                } {
                                  consulta.alergias.length ===
                                    1
                                    ? 'alergia registrada'
                                    : 'alergias registradas'
                                }
                              </Text>
                            )
                          }

                          <Text
                            style={
                              styles.consultaFecha
                            }
                          >
                            {
                              new Date(
                                consulta.fecha
                              ).toLocaleString()
                            }
                          </Text>

                        </View>

                        <Text
                          style={
                            styles.consultaAbrir
                          }
                        >
                          Abrir
                        </Text>

                      </Pressable>
                    );
                  }
                )
              }

            </View>
          )
        }

      </ScrollView>

    </SafeAreaView>
  );
}

// ==================================================
// ESTILOS
// ==================================================

const styles =
  StyleSheet.create({

    // ==================================================
    // PANTALLA
    // ==================================================

    container: {
      flex: 1,
      backgroundColor:
        '#EEF2F6',
    },

    contenido: {
      flexGrow: 1,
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
      paddingVertical: 20,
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
      fontSize: 28,
      lineHeight: 32,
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
    // PESO
    // ==================================================

    pesoContainer: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 16,
      padding: 14,
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
      borderLeftWidth: 4,
      borderLeftColor:
        '#1565C0',
      marginBottom: 14,
    },

    seccionTitulo: {
      fontSize: 16,
      fontWeight: '800',
      color: '#17202A',
      marginBottom: 3,
    },

    seccionDescripcion: {
      fontSize: 10,
      lineHeight: 15,
      color: '#667085',
      marginBottom: 10,
    },

    filaPeso: {
      flexDirection: 'row',
      alignItems: 'stretch',
    },

    input: {
      flex: 1,
      backgroundColor:
        '#FFFFFF',
      borderWidth: 1,
      borderColor:
        '#D2DCE6',
      borderRadius: 11,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 20,
      fontWeight: '700',
      color: '#17202A',
    },

    unidadContainer: {
      minWidth: 56,
      marginLeft: 8,
      borderRadius: 11,
      backgroundColor:
        '#EDF5FC',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor:
        '#D4E4F2',
    },

    unidad: {
      fontSize: 14,
      fontWeight: '800',
      color: '#0F4C81',
    },

    // ==================================================
    // ALERGIAS
    // ==================================================

    alergiasContainer: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 16,
      padding: 14,
      marginBottom: 14,
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
    },

    sinAlergias: {
      fontSize: 10,
      lineHeight: 15,
      color: '#7A8490',
      marginTop: 3,
      marginBottom: 2,
    },

    alergiaItem: {
      marginTop: 9,
      backgroundColor:
        '#FFF1F0',
      borderRadius: 9,
      borderLeftWidth: 4,
      borderLeftColor:
        '#B42318',
      paddingVertical: 9,
      paddingHorizontal: 10,

      flexDirection: 'row',
      alignItems: 'center',
      justifyContent:
        'space-between',
    },

    alergiaInformacion: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
    },

    alergiaIcono: {
      fontSize: 13,
      marginRight: 7,
      color: '#9A2C25',
    },

    alergiaNombre: {
      flex: 1,
      fontSize: 12,
      fontWeight: '800',
      color: '#9A2C25',
    },

    botonEliminarAlergia: {
      marginLeft: 8,
      paddingVertical: 4,
      paddingHorizontal: 2,
    },

    textoEliminarAlergia: {
      fontSize: 9,
      fontWeight: '800',
      color: '#9A2C25',
    },

    notaAlergias: {
      backgroundColor:
        '#F8FAFC',
      borderRadius: 9,
      padding: 9,
      marginTop: 10,
      borderLeftWidth: 3,
      borderLeftColor:
        '#9EBAD3',
    },

    notaAlergiasTexto: {
      fontSize: 9,
      lineHeight: 14,
      color: '#667085',
    },

    // ==================================================
    // CONTINUAR
    // ==================================================

    boton: {
      backgroundColor:
        '#0F4C81',
      paddingVertical: 14,
      borderRadius: 12,
      borderWidth: 1,
      borderColor:
        '#0B3B65',
    },

    textoBoton: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '800',
      textAlign: 'center',
      letterSpacing: 0.3,
    },

    // ==================================================
    // PESO DESCONOCIDO
    // ==================================================

    botonPesoDesconocido: {
      marginTop: 9,
      backgroundColor:
        '#FFFFFF',
      borderWidth: 1,
      borderColor:
        '#C8D6E5',
      borderRadius: 12,
      paddingVertical: 12,
    },

    textoPesoDesconocido: {
      color: '#0F4C81',
      textAlign: 'center',
      fontWeight: '800',
      fontSize: 11,
    },

    // ==================================================
    // HISTORIAL
    // ==================================================

    historialContainer: {
      marginTop: 24,
    },

    historialTitulo: {
      fontSize: 16,
      fontWeight: '800',
      color: '#17202A',
    },

    historialDescripcion: {
      fontSize: 10,
      color: '#667085',
      marginTop: 2,
      marginBottom: 9,
    },

    botonBorrarHistorial: {
      alignSelf: 'flex-start',
      marginBottom: 10,
      backgroundColor:
        '#FFF7F6',
      borderRadius: 20,
      paddingHorizontal: 9,
      paddingVertical: 5,
    },

    textoBorrarHistorial: {
      fontSize: 9,
      fontWeight: '800',
      color: '#9A2C25',
    },

    // ==================================================
    // CONSULTA
    // ==================================================

    consulta: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 14,
      padding: 12,
      marginBottom: 8,
      borderWidth: 1,
      borderColor:
        '#DCE3EA',

      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'center',
    },

    consultaInformacion: {
      flex: 1,
    },

    consultaPeso: {
      fontSize: 17,
      fontWeight: '800',
      color: '#0F4C81',
    },

    consultaOrigen: {
      fontSize: 9,
      color: '#667085',
      marginTop: 2,
    },

    consultaOrigenEstimado: {
      alignSelf: 'flex-start',
      fontSize: 9,
      fontWeight: '800',
      color: '#7A5700',
      backgroundColor:
        '#FFF1C7',
      borderRadius: 20,
      paddingHorizontal: 7,
      paddingVertical: 3,
      marginTop: 4,
    },

    consultaPesoAlto: {
      alignSelf: 'flex-start',
      fontSize: 9,
      fontWeight: '800',
      color: '#9A2C25',
      backgroundColor:
        '#FFF1F0',
      borderRadius: 20,
      paddingHorizontal: 7,
      paddingVertical: 3,
      marginTop: 4,
    },

    consultaAlergias: {
      fontSize: 9,
      fontWeight: '700',
      color: '#9A2C25',
      marginTop: 4,
    },

    consultaFecha: {
      fontSize: 9,
      color: '#8A939D',
      marginTop: 4,
    },

    consultaAbrir: {
      fontSize: 11,
      fontWeight: '800',
      color: '#0F4C81',
      marginLeft: 12,
    },
  });
