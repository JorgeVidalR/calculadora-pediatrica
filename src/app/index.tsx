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
    alergiaInput,
    setAlergiaInput,
  ] =
    useState('');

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
    () => {

      const nuevaAlergia =
        alergiaInput.trim();

      // ----------------------------------------------
      // TEXTO VACÍO
      // ----------------------------------------------

      if (
        nuevaAlergia === ''
      ) {

        Alert.alert(
          'Alergia vacía',
          'Ingrese el nombre de una alergia o medicamento.'
        );

        return;
      }

      // ----------------------------------------------
      // LIMPIAR Y ELIMINAR DUPLICADOS
      // ----------------------------------------------

      const nuevaLista =
        limpiarAlergias([
          ...alergias,
          nuevaAlergia,
        ]);

      // Si la lista no aumentó,
      // significa que ya estaba registrada.

      if (
        nuevaLista.length ===
        alergias.length
      ) {

        Alert.alert(
          'Alergia ya registrada',
          'Esta alergia ya se encuentra en la lista.'
        );

        setAlergiaInput('');

        return;
      }

      setAlergias(
        nuevaLista
      );

      setAlergiaInput('');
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

          // Por ahora el historial NO guarda alergias.
          // Evitamos aplicar las alergias actuales
          // a una consulta histórica.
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
          Ingrese los datos del paciente
        </Text>

        {/* ======================================== */}
        {/* PESO */}
        {/* ======================================== */}

        <Text
          style={
            styles.seccionTitulo
          }
        >
          Peso del paciente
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

          <Text
            style={
              styles.unidad
            }
          >
            kg
          </Text>

        </View>

        {/* ======================================== */}
        {/* ALERGIAS */}
        {/* ======================================== */}

        <View
          style={
            styles.alergiasContainer
          }
        >

          <Text
            style={
              styles.alergiasTitulo
            }
          >
            Alergias conocidas
          </Text>

          <Text
            style={
              styles.alergiasDescripcion
            }
          >
            Opcional. Registre alergias
            conocidas del paciente para
            mostrar advertencias durante
            esta consulta.
          </Text>

          {/* -------------------------------------- */}
          {/* INGRESO DE ALERGIA */}
          {/* -------------------------------------- */}

          <View
            style={
              styles.filaAlergia
            }
          >

            <TextInput
              style={
                styles.inputAlergia
              }
              value={
                alergiaInput
              }
              onChangeText={
                setAlergiaInput
              }
              placeholder="Ej: Fentanilo"
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={
                agregarAlergia
              }
            />

            <Pressable
              style={
                styles.botonAgregarAlergia
              }
              onPress={
                agregarAlergia
              }
            >

              <Text
                style={
                  styles.textoBotonAgregarAlergia
                }
              >
                AGREGAR
              </Text>

            </Pressable>

          </View>

          {/* -------------------------------------- */}
          {/* SIN ALERGIAS */}
          {/* -------------------------------------- */}

          {alergias.length ===
            0 && (

            <Text
              style={
                styles.sinAlergias
              }
            >
              No hay alergias
              registradas para esta
              consulta.
            </Text>
          )}

          {/* -------------------------------------- */}
          {/* LISTA DE ALERGIAS */}
          {/* -------------------------------------- */}

          {alergias.map(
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
          )}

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
              La aplicación solo
              comparará coincidencias
              directas con los nombres
              registrados. No se
              inferirán alergias
              cruzadas ni medicamentos
              alternativos.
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

                      {sobre30 && (

                        <Text
                          style={
                            styles.consultaPesoAlto
                          }
                        >
                          ⚠ Sobre 30 kg
                        </Text>
                      )}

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

    // ==================================================
    // PANTALLA
    // ==================================================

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

    // ==================================================
    // TÍTULO
    // ==================================================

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

    seccionTitulo: {
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 10,
    },

    // ==================================================
    // PESO
    // ==================================================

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

    // ==================================================
    // ALERGIAS
    // ==================================================

    alergiasContainer: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 14,
      padding: 18,
      marginBottom: 24,
    },

    alergiasTitulo: {
      fontSize: 19,
      fontWeight: '700',
    },

    alergiasDescripcion: {
      fontSize: 14,
      lineHeight: 20,
      color: '#666666',
      marginTop: 5,
      marginBottom: 16,
    },

    filaAlergia: {
      flexDirection: 'row',
      alignItems: 'center',
    },

    inputAlergia: {
      flex: 1,
      borderWidth: 1,
      borderColor:
        '#B8C0CC',
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 16,
      backgroundColor:
        '#FFFFFF',
    },

    botonAgregarAlergia: {
      marginLeft: 8,
      backgroundColor:
        '#1565C0',
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 13,
    },

    textoBotonAgregarAlergia: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '700',
    },

    sinAlergias: {
      fontSize: 14,
      color: '#777777',
      marginTop: 14,
    },

    alergiaItem: {
      marginTop: 12,
      borderWidth: 1,
      borderColor:
        '#F5B7B1',
      backgroundColor:
        '#FDECEC',
      borderRadius: 10,
      paddingVertical: 11,
      paddingHorizontal: 12,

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
      fontSize: 17,
      marginRight: 8,
      color: '#842029',
    },

    alergiaNombre: {
      flex: 1,
      fontSize: 16,
      fontWeight: '700',
      color: '#842029',
    },

    botonEliminarAlergia: {
      marginLeft: 10,
    },

    textoEliminarAlergia: {
      fontSize: 12,
      fontWeight: '700',
      color: '#B00020',
    },

    notaAlergias: {
      backgroundColor:
        '#F5F7FA',
      borderRadius: 10,
      padding: 12,
      marginTop: 16,
    },

    notaAlergiasTexto: {
      fontSize: 12,
      lineHeight: 17,
      color: '#666666',
    },

    // ==================================================
    // CONTINUAR
    // ==================================================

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

    // ==================================================
    // PESO DESCONOCIDO
    // ==================================================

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

    // ==================================================
    // HISTORIAL
    // ==================================================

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

    // ==================================================
    // CONSULTA
    // ==================================================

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

    consultaOrigen: {
      fontSize: 12,
      color: '#666666',
      marginTop: 3,
    },

    consultaOrigenEstimado: {
      fontSize: 12,
      fontWeight: '700',
      color: '#8A6500',
      marginTop: 3,
    },

    consultaPesoAlto: {
      fontSize: 12,
      fontWeight: '700',
      color: '#842029',
      marginTop: 3,
    },

    consultaFecha: {
      fontSize: 13,
      color: '#666666',
      marginTop: 4,
    },

    consultaAbrir: {
      fontSize: 15,
      fontWeight: '700',
      color: '#1565C0',
      marginLeft: 15,
    },
  });