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
  ConsultaReciente,
  eliminarHistorial,
  guardarConsulta,
  obtenerUltimasConsultas,
} from '../data/history/historyRepository';

// ==================================================
// PANTALLA INICIAL
// ==================================================

export default function InicioScreen() {

  // ------------------------------------------------
  // PESO INGRESADO MANUALMENTE
  // ------------------------------------------------

  const [
    peso,
    setPeso,
  ] =
    useState('');

  // ------------------------------------------------
  // BASE DE DATOS
  // ------------------------------------------------

  const db =
    useSQLiteContext();

  // ------------------------------------------------
  // HISTORIAL
  // ------------------------------------------------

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
      [db]
    );

  // ------------------------------------------------
  // RECARGAR HISTORIAL CADA VEZ QUE LA PANTALLA
  // VUELVE A ESTAR ACTIVA
  // ------------------------------------------------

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
  // IR A REANIMACIÓN CON PESO MEDIDO
  // ==================================================

  const irAReanimacion =
    async (
      pesoNumero: number
    ) => {

      try {

        // ------------------------------------------
        // GUARDAR COMO PESO MEDIDO
        // ------------------------------------------

        await guardarConsulta(
          db,
          pesoNumero,
          'medido'
        );

        // Actualizar estado del historial.
        await cargarHistorial();

      } catch (error) {

        // Si falla el historial,
        // la calculadora puede continuar.

        console.error(
          'No se pudo guardar la consulta:',
          error
        );
      }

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
  // VALIDAR PESO MANUAL Y CONTINUAR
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

      // Se muestra una advertencia,
      // pero NO se bloquea la consulta.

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
      // PESO DENTRO DEL RANGO HABITUAL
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
          Ingrese el peso del paciente
        </Text>

        {/* ======================================== */}
        {/* INGRESO DE PESO */}
        {/* ======================================== */}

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

          <Text
            style={
              styles.unidad
            }
          >
            kg
          </Text>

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
          onPress={() =>
            router.push(
              '/estimar-peso'
            )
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

        {historial.length >
          0 && (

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

            {historial.map(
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

                      {/* -------------------------- */}
                      {/* PESO */}
                      {/* -------------------------- */}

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

                      {/* -------------------------- */}
                      {/* ORIGEN DEL PESO */}
                      {/* -------------------------- */}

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

                      {/* -------------------------- */}
                      {/* PESO SOBRE 30 KG */}
                      {/* -------------------------- */}

                      {sobre30 && (
                        <Text
                          style={
                            styles.consultaPesoAlto
                          }
                        >
                          ⚠ Sobre 30 kg
                        </Text>
                      )}

                      {/* -------------------------- */}
                      {/* FECHA */}
                      {/* -------------------------- */}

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
            )}

          </View>
        )}

      </ScrollView>

    </SafeAreaView>
  );
}

// ==================================================
// ESTILOS
// ==================================================

const styles =
  StyleSheet.create({

    // ------------------------------------------------
    // PANTALLA
    // ------------------------------------------------

    container: {
      flex: 1,
      backgroundColor:
        '#F5F7FA',
    },

    contenido: {
      flexGrow: 1,
      paddingHorizontal: 24,
      paddingTop: 80,
      paddingBottom: 40,
    },

    // ------------------------------------------------
    // TÍTULO
    // ------------------------------------------------

    titulo: {
      fontSize: 30,
      fontWeight: '700',
      textAlign: 'center',
      marginBottom: 12,
    },

    subtitulo: {
      fontSize: 18,
      textAlign: 'center',
      marginBottom: 32,
    },

    // ------------------------------------------------
    // PESO
    // ------------------------------------------------

    filaPeso: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 24,
    },

    input: {
      flex: 1,
      backgroundColor:
        '#FFFFFF',
      borderWidth: 1,
      borderColor:
        '#B8C0CC',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 20,
    },

    unidad: {
      fontSize: 20,
      fontWeight: '600',
      marginLeft: 12,
    },

    // ------------------------------------------------
    // CONTINUAR
    // ------------------------------------------------

    boton: {
      backgroundColor:
        '#1565C0',
      paddingVertical: 16,
      borderRadius: 12,
    },

    textoBoton: {
      color: '#FFFFFF',
      fontSize: 17,
      fontWeight: '700',
      textAlign: 'center',
    },

    // ------------------------------------------------
    // PESO DESCONOCIDO
    // ------------------------------------------------

    botonPesoDesconocido: {
      marginTop: 12,
      backgroundColor:
        '#FFFFFF',
      borderWidth: 1,
      borderColor:
        '#1565C0',
      borderRadius: 12,
      paddingVertical: 15,
    },

    textoPesoDesconocido: {
      color: '#1565C0',
      textAlign: 'center',
      fontWeight: '700',
      fontSize: 16,
    },

    // ------------------------------------------------
    // HISTORIAL
    // ------------------------------------------------

    historialContainer: {
      marginTop: 36,
    },

    historialTitulo: {
      fontSize: 21,
      fontWeight: '700',
    },

    historialDescripcion: {
      fontSize: 14,
      color: '#666666',
      marginTop: 4,
      marginBottom: 14,
    },

    botonBorrarHistorial: {
      alignSelf: 'flex-start',
      marginBottom: 16,
    },

    textoBorrarHistorial: {
      fontSize: 14,
      fontWeight: '700',
      color: '#B00020',
    },

    // ------------------------------------------------
    // CONSULTA
    // ------------------------------------------------

    consulta: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 12,
      padding: 16,
      marginBottom: 10,

      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'center',
    },

    consultaInformacion: {
      flex: 1,
    },

    consultaPeso: {
      fontSize: 19,
      fontWeight: '700',
    },

    // ------------------------------------------------
    // ORIGEN: MEDIDO
    // ------------------------------------------------

    consultaOrigen: {
      fontSize: 12,
      color: '#666666',
      marginTop: 3,
    },

    // ------------------------------------------------
    // ORIGEN: ESTIMADO
    // ------------------------------------------------

    consultaOrigenEstimado: {
      fontSize: 12,
      fontWeight: '700',
      color: '#8A6500',
      marginTop: 3,
    },

    // ------------------------------------------------
    // PESO > 30 KG
    // ------------------------------------------------

    consultaPesoAlto: {
      fontSize: 12,
      fontWeight: '700',
      color: '#842029',
      marginTop: 3,
    },

    // ------------------------------------------------
    // FECHA
    // ------------------------------------------------

    consultaFecha: {
      fontSize: 13,
      color: '#666666',
      marginTop: 4,
    },

    // ------------------------------------------------
    // ABRIR
    // ------------------------------------------------

    consultaAbrir: {
      fontSize: 15,
      fontWeight: '700',
      color: '#1565C0',
      marginLeft: 15,
    },
  });