import { useState } from 'react';

import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { router } from 'expo-router';

import {
  useSQLiteContext,
} from 'expo-sqlite';

import {
  edadDentroDeRangoEstimacion,
  estimarPeso,
} from '../domain/patient/estimatedWeight';

import type {
  ResultadoEstimacionPeso,
  SexoPaciente,
} from '../domain/patient/estimatedWeight';

import {
  guardarConsulta,
} from '../data/history/historyRepository';

// ==================================================
// PANTALLA
// ==================================================

export default function EstimarPesoScreen() {

  const db =
    useSQLiteContext();

  // ------------------------------------------------
  // DATOS DEL PACIENTE
  // ------------------------------------------------

  const [
    edadAnios,
    setEdadAnios,
  ] = useState('');

  const [
    edadMeses,
    setEdadMeses,
  ] = useState('');

  const [
    estaturaCm,
    setEstaturaCm,
  ] = useState('');

  const [
    sexo,
    setSexo,
  ] =
    useState<
      SexoPaciente | null
    >(null);

  // ------------------------------------------------
  // RESULTADO
  // ------------------------------------------------

  const [
    resultadoEstimacion,
    setResultadoEstimacion,
  ] =
    useState<
      ResultadoEstimacionPeso | null
    >(null);

  // ------------------------------------------------
  // PESO ESTIMADO SOBRE 30 KG
  // ------------------------------------------------

  const pesoEstimadoSobre30 =
    resultadoEstimacion !== null &&
    resultadoEstimacion.estado ===
      'calculado' &&
    resultadoEstimacion.pesoKg !==
      null &&
    resultadoEstimacion.pesoKg > 30;

  // ==================================================
  // CONVERTIR TEXTO A NÚMERO
  // ==================================================

  const convertirNumero = (
    valor: string
  ): number => {

    if (
      valor.trim() === ''
    ) {
      return Number.NaN;
    }

    return Number(
      valor.replace(
        ',',
        '.'
      )
    );
  };

  // ==================================================
  // LIMPIAR RESULTADO
  // ==================================================

  const limpiarResultado =
    () => {

      setResultadoEstimacion(
        null
      );
    };

  // ==================================================
  // OBTENER EDAD
  // ==================================================

  const obtenerEdadValida = ():
    | {
        anios: number;
        meses: number;
      }
    | null => {

    const anios =
      convertirNumero(
        edadAnios
      );

    // Si meses queda vacío,
    // se interpreta como 0.

    const meses =
      edadMeses.trim() === ''
        ? 0
        : convertirNumero(
            edadMeses
          );

    // ----------------------------------------------
    // VALIDAR AÑOS
    // ----------------------------------------------

    if (
      !Number.isInteger(
        anios
      )
    ) {

      Alert.alert(
        'Edad inválida',
        'Ingresa los años del paciente utilizando un número entero.'
      );

      return null;
    }

    // ----------------------------------------------
    // VALIDAR MESES
    // ----------------------------------------------

    if (
      !Number.isInteger(
        meses
      )
    ) {

      Alert.alert(
        'Meses inválidos',
        'Los meses deben ser un número entero entre 0 y 11.'
      );

      return null;
    }

    if (
      meses < 0 ||
      meses > 11
    ) {

      Alert.alert(
        'Meses inválidos',
        'Los meses deben estar entre 0 y 11.'
      );

      return null;
    }

    // ----------------------------------------------
    // VALIDAR RANGO PEDIÁTRICO
    // ----------------------------------------------

    if (
      !edadDentroDeRangoEstimacion(
        anios,
        meses
      )
    ) {

      setResultadoEstimacion(
        null
      );

      Alert.alert(
        'Edad fuera de rango',
        'La estimación de peso está disponible solamente para pacientes desde 0 años hasta 17 años y 11 meses.'
      );

      return null;
    }

    return {
      anios,
      meses,
    };
  };

  // ==================================================
  // CALCULAR PESO
  // ==================================================

  const calcularPeso =
    () => {

      // --------------------------------------------
      // VALIDAR EDAD
      // --------------------------------------------

      const edad =
        obtenerEdadValida();

      if (
        edad === null
      ) {
        return;
      }

      // --------------------------------------------
      // VALIDAR SEXO
      // --------------------------------------------

      if (
        sexo === null
      ) {

        Alert.alert(
          'Sexo requerido',
          'Selecciona el sexo del paciente.'
        );

        return;
      }

      // --------------------------------------------
      // VALIDAR LONGITUD / ESTATURA
      // --------------------------------------------

      const estatura =
        convertirNumero(
          estaturaCm
        );

      if (
        !Number.isFinite(
          estatura
        ) ||
        estatura <= 0
      ) {

        Alert.alert(
          'Longitud o estatura inválida',
          'Ingresa una longitud o estatura válida en centímetros.'
        );

        return;
      }

      // --------------------------------------------
      // CALCULAR CON REFERENCIA OMS
      // --------------------------------------------

      const resultado =
        estimarPeso({
          metodo:
            'oms-referencia',

          edadAnios:
            edad.anios,

          edadMeses:
            edad.meses,

          estaturaCm:
            estatura,

          sexo,
        });

      setResultadoEstimacion(
        resultado
      );
    };

  // ==================================================
  // USAR PESO ESTIMADO
  // ==================================================

  const usarPesoEstimado =
    async () => {

      if (
        resultadoEstimacion ===
          null ||
        resultadoEstimacion.estado !==
          'calculado' ||
        resultadoEstimacion.pesoKg ===
          null
      ) {

        Alert.alert(
          'Peso no disponible',
          'No existe un peso de referencia calculado para utilizar.'
        );

        return;
      }

      const peso =
        resultadoEstimacion.pesoKg;

      // --------------------------------------------
      // CONFIRMACIÓN
      // --------------------------------------------

      Alert.alert(
        'Usar peso estimado',
        `Se utilizarán ${peso} kg para realizar los cálculos clínicos de la aplicación.\n\nEste valor es una estimación de referencia y no corresponde a un peso medido.`,
        [
          {
            text:
              'Cancelar',

            style:
              'cancel',
          },

          {
            text:
              'Confirmar',

            onPress:
              async () => {

                try {

                  // ----------------------------------
                  // GUARDAR EN HISTORIAL
                  // ----------------------------------

                  await guardarConsulta(
                    db,
                    peso,
                    'estimado'
                  );

                  // ----------------------------------
                  // IR A REANIMACIÓN
                  // ----------------------------------

                  router.push({
                    pathname:
                      '/reanimacion',

                    params: {
                      peso:
                        peso.toString(),

                      origenPeso:
                        'estimado',
                    },
                  });

                } catch (error) {

                  console.error(
                    'Error al utilizar peso estimado:',
                    error
                  );

                  Alert.alert(
                    'Error',
                    'No fue posible continuar con el peso estimado.'
                  );
                }
              },
          },
        ]
      );
    };

  // ==================================================
  // DESCRIPCIÓN DEL MÉTODO
  // ==================================================

  const obtenerNombreMetodo =
    (): string => {

      if (
        resultadoEstimacion
          ?.metodoReferenciaOMS ===
        'peso-longitud'
      ) {

        return (
          'Peso para longitud'
        );
      }

      if (
        resultadoEstimacion
          ?.metodoReferenciaOMS ===
        'peso-estatura'
      ) {

        return (
          'Peso para estatura'
        );
      }

      if (
        resultadoEstimacion
          ?.metodoReferenciaOMS ===
        'imc-edad'
      ) {

        return (
          'IMC para la edad + estatura'
        );
      }

      return (
        'No disponible'
      );
    };

  // ==================================================
  // INTERFAZ
  // ==================================================

  return (
    <ScrollView
      style={
        styles.container
      }
      contentContainerStyle={
        styles.contentContainer
      }
    >

      {/* ======================================== */}
      {/* TÍTULO */}
      {/* ======================================== */}

      <Text
        style={
          styles.titulo
        }
      >
        Estimar peso
      </Text>

      <Text
        style={
          styles.subtitulo
        }
      >
        Utiliza esta opción solamente
        cuando no se conozca el peso
        medido del paciente.
      </Text>

      {/* ======================================== */}
      {/* ADVERTENCIA */}
      {/* ======================================== */}

      <View
        style={
          styles.advertencia
        }
      >

        <Text
          style={
            styles.advertenciaTitulo
          }
        >
          ⚠ PESO DE REFERENCIA ESTIMADO
        </Text>

        <Text
          style={
            styles.advertenciaTexto
          }
        >
          El resultado se obtiene a
          partir de referencias OMS y no
          corresponde a un peso medido
          directamente al paciente.
        </Text>

        <Text
          style={
            styles.advertenciaTexto
          }
        >
          Puede existir una diferencia
          entre este valor y el peso real
          del paciente.
        </Text>

        <Text
          style={
            styles.advertenciaTexto
          }
        >
          Disponible desde 0 años hasta
          17 años y 11 meses.
        </Text>

      </View>

      {/* ======================================== */}
      {/* FORMULARIO */}
      {/* ======================================== */}

      <View
        style={
          styles.formulario
        }
      >

        {/* -------------------------------------- */}
        {/* EDAD */}
        {/* -------------------------------------- */}

        <Text
          style={
            styles.seccionTitulo
          }
        >
          Edad del paciente
        </Text>

        <View
          style={
            styles.fila
          }
        >

          <View
            style={
              styles.campoMitad
            }
          >

            <Text
              style={
                styles.label
              }
            >
              Años
            </Text>

            <TextInput
              style={
                styles.input
              }
              value={
                edadAnios
              }
              onChangeText={(
                valor
              ) => {

                setEdadAnios(
                  valor
                );

                limpiarResultado();
              }}
              keyboardType="number-pad"
              placeholder="Ej: 8"
            />

          </View>

          <View
            style={
              styles.campoMitad
            }
          >

            <Text
              style={
                styles.label
              }
            >
              Meses
            </Text>

            <TextInput
              style={
                styles.input
              }
              value={
                edadMeses
              }
              onChangeText={(
                valor
              ) => {

                setEdadMeses(
                  valor
                );

                limpiarResultado();
              }}
              keyboardType="number-pad"
              placeholder="Opcional"
            />

            <Text
              style={
                styles.ayuda
              }
            >
              Si se deja vacío se
              considera 0 meses.
            </Text>

          </View>

        </View>

        {/* -------------------------------------- */}
        {/* SEXO */}
        {/* -------------------------------------- */}

        <Text
          style={[
            styles.seccionTitulo,
            styles.seccionSeparada,
          ]}
        >
          Sexo
        </Text>

        <View
          style={
            styles.fila
          }
        >

          <Pressable
            style={[
              styles.sexoBoton,

              sexo ===
                'femenino' &&
                styles.sexoBotonSeleccionado,
            ]}
            onPress={() => {

              setSexo(
                'femenino'
              );

              limpiarResultado();
            }}
          >

            <Text
              style={[
                styles.sexoTexto,

                sexo ===
                  'femenino' &&
                  styles.sexoTextoSeleccionado,
              ]}
            >
              Femenino
            </Text>

          </Pressable>

          <Pressable
            style={[
              styles.sexoBoton,

              sexo ===
                'masculino' &&
                styles.sexoBotonSeleccionado,
            ]}
            onPress={() => {

              setSexo(
                'masculino'
              );

              limpiarResultado();
            }}
          >

            <Text
              style={[
                styles.sexoTexto,

                sexo ===
                  'masculino' &&
                  styles.sexoTextoSeleccionado,
              ]}
            >
              Masculino
            </Text>

          </Pressable>

        </View>

        {/* -------------------------------------- */}
        {/* LONGITUD / ESTATURA */}
        {/* -------------------------------------- */}

        <Text
          style={[
            styles.seccionTitulo,
            styles.seccionSeparada,
          ]}
        >
          Longitud / Estatura
        </Text>

        <TextInput
          style={
            styles.input
          }
          value={
            estaturaCm
          }
          onChangeText={(
            valor
          ) => {

            setEstaturaCm(
              valor
            );

            limpiarResultado();
          }}
          keyboardType="decimal-pad"
          placeholder="Ej: 130"
        />

        <Text
          style={
            styles.ayuda
          }
        >
          Ingresa el valor en centímetros.
        </Text>

        {/* -------------------------------------- */}
        {/* CALCULAR */}
        {/* -------------------------------------- */}

        <Pressable
          style={
            styles.calcularBoton
          }
          onPress={
            calcularPeso
          }
        >

          <Text
            style={
              styles.calcularBotonTexto
            }
          >
            CALCULAR PESO DE REFERENCIA
          </Text>

        </Pressable>

      </View>

      {/* ======================================== */}
      {/* RESULTADO */}
      {/* ======================================== */}

      {resultadoEstimacion !==
        null && (

        <View
          style={
            styles.resultado
          }
        >

          <Text
            style={
              styles.resultadoTitulo
            }
          >
            Resultado
          </Text>

          {/* ------------------------------------ */}
          {/* RESULTADO CALCULADO */}
          {/* ------------------------------------ */}

          {resultadoEstimacion.estado ===
            'calculado' &&
          resultadoEstimacion.pesoKg !==
            null ? (

            <>

              <Text
                style={
                  styles.resultadoEtiqueta
                }
              >
                PESO DE REFERENCIA ESTIMADO
              </Text>

              <Text
                style={
                  styles.pesoResultado
                }
              >
                {
                  resultadoEstimacion.pesoKg
                }{' '}
                kg
              </Text>

              <Text
                style={
                  styles.resultadoTexto
                }
              >
                {
                  resultadoEstimacion.observacion
                }
              </Text>

              {/* -------------------------------- */}
              {/* INFORMACIÓN OMS */}
              {/* -------------------------------- */}

              <View
                style={
                  styles.trazabilidad
                }
              >

                <Text
                  style={
                    styles.trazabilidadTitulo
                  }
                >
                  Información de la referencia
                </Text>

                <Text
                  style={
                    styles.trazabilidadTexto
                  }
                >
                  Método:{' '}
                  {
                    obtenerNombreMetodo()
                  }
                </Text>

                {resultadoEstimacion
                  .referenciaOMS && (

                  <>

                    <Text
                      style={
                        styles.trazabilidadTexto
                      }
                    >
                      Fuente:{' '}
                      {
                        resultadoEstimacion
                          .referenciaOMS
                          .fuente
                      }
                    </Text>

                    <Text
                      style={
                        styles.trazabilidadTexto
                      }
                    >
                      Versión:{' '}
                      {
                        resultadoEstimacion
                          .referenciaOMS
                          .version
                      }
                    </Text>

                    <Text
                      style={
                        styles.trazabilidadTexto
                      }
                    >
                      Referencia:{' '}
                      {
                        resultadoEstimacion
                          .referenciaOMS
                          .referencia
                      }
                    </Text>

                  </>
                )}

              </View>

              {/* -------------------------------- */}
              {/* ADVERTENCIA: PESO ESTIMADO */}
              {/* -------------------------------- */}

              <View
                style={
                  styles.advertenciaResultado
                }
              >

                <Text
                  style={
                    styles.advertenciaResultadoTexto
                  }
                >
                  ⚠ Este peso es una
                  estimación de referencia
                  y no corresponde a un
                  peso medido.
                </Text>

              </View>

              {/* -------------------------------- */}
              {/* ADVERTENCIA: PESO > 30 KG */}
              {/* -------------------------------- */}

              {pesoEstimadoSobre30 && (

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
                    El peso de referencia
                    estimado supera los 30 kg.
                    Este valor puede seguir
                    utilizándose, pero se
                    encuentra sobre el rango
                    pediátrico habitual
                    definido actualmente en
                    la aplicación.
                  </Text>

                </View>
              )}

              {/* -------------------------------- */}
              {/* USAR PESO */}
              {/* -------------------------------- */}

              <Pressable
                style={
                  styles.usarBoton
                }
                onPress={
                  usarPesoEstimado
                }
              >

                <Text
                  style={
                    styles.usarBotonTexto
                  }
                >
                  USAR ESTE PESO
                </Text>

              </Pressable>

            </>

          ) : (

            // ------------------------------------
            // NO SE PUDO CALCULAR
            // ------------------------------------

            <>

              <Text
                style={
                  styles.pendienteTitulo
                }
              >
                No fue posible calcular
                el peso
              </Text>

              <Text
                style={
                  styles.resultadoTexto
                }
              >
                {
                  resultadoEstimacion.observacion
                }
              </Text>

              {resultadoEstimacion
                .referenciaOMS && (

                <View
                  style={
                    styles.trazabilidad
                  }
                >

                  <Text
                    style={
                      styles.trazabilidadTitulo
                    }
                  >
                    Referencia utilizada
                  </Text>

                  <Text
                    style={
                      styles.trazabilidadTexto
                    }
                  >
                    {
                      resultadoEstimacion
                        .referenciaOMS
                        .version
                    }
                  </Text>

                </View>
              )}

            </>
          )}

        </View>
      )}

      {/* ======================================== */}
      {/* VOLVER */}
      {/* ======================================== */}

      <Pressable
        style={
          styles.volverBoton
        }
        onPress={() =>
          router.back()
        }
      >

        <Text
          style={
            styles.volverTexto
          }
        >
          Volver
        </Text>

      </Pressable>

    </ScrollView>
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
        '#F5F5F5',
    },

    contentContainer: {
      padding: 20,
      paddingBottom: 40,
    },

    titulo: {
      fontSize: 28,
      fontWeight: '700',
      marginBottom: 8,
    },

    subtitulo: {
      fontSize: 15,
      color: '#555555',
      lineHeight: 21,
      marginBottom: 18,
    },

    // ------------------------------------------------
    // ADVERTENCIA SUPERIOR
    // ------------------------------------------------

    advertencia: {
      backgroundColor:
        '#FFF3CD',
      borderWidth: 1,
      borderColor:
        '#FFE69C',
      borderRadius: 12,
      padding: 16,
      marginBottom: 20,
    },

    advertenciaTitulo: {
      fontSize: 16,
      fontWeight: '700',
      color: '#664D03',
      marginBottom: 8,
    },

    advertenciaTexto: {
      fontSize: 13,
      lineHeight: 19,
      color: '#664D03',
      marginTop: 4,
    },

    // ------------------------------------------------
    // FORMULARIO
    // ------------------------------------------------

    formulario: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 12,
      padding: 16,
    },

    seccionTitulo: {
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 10,
    },

    seccionSeparada: {
      marginTop: 20,
    },

    fila: {
      flexDirection: 'row',
      gap: 12,
    },

    campoMitad: {
      flex: 1,
    },

    label: {
      fontSize: 14,
      fontWeight: '600',
      marginBottom: 6,
    },

    input: {
      borderWidth: 1,
      borderColor:
        '#CCCCCC',
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 11,
      fontSize: 16,
      backgroundColor:
        '#FFFFFF',
    },

    ayuda: {
      fontSize: 11,
      color: '#777777',
      marginTop: 5,
      lineHeight: 15,
    },

    // ------------------------------------------------
    // SEXO
    // ------------------------------------------------

    sexoBoton: {
      flex: 1,
      borderWidth: 1,
      borderColor:
        '#CCCCCC',
      borderRadius: 8,
      paddingVertical: 13,
      alignItems: 'center',
      backgroundColor:
        '#FFFFFF',
    },

    sexoBotonSeleccionado: {
      borderColor:
        '#1976D2',
      backgroundColor:
        '#EAF4FF',
    },

    sexoTexto: {
      fontSize: 14,
      fontWeight: '600',
      color: '#333333',
    },

    sexoTextoSeleccionado: {
      color: '#0D47A1',
    },

    // ------------------------------------------------
    // CALCULAR
    // ------------------------------------------------

    calcularBoton: {
      backgroundColor:
        '#1976D2',
      borderRadius: 10,
      paddingVertical: 15,
      paddingHorizontal: 12,
      alignItems: 'center',
      marginTop: 24,
    },

    calcularBotonTexto: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '700',
      textAlign: 'center',
    },

    // ------------------------------------------------
    // RESULTADO
    // ------------------------------------------------

    resultado: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 12,
      padding: 18,
      marginTop: 20,
    },

    resultadoTitulo: {
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 12,
    },

    resultadoEtiqueta: {
      fontSize: 12,
      fontWeight: '700',
      color: '#666666',
      marginBottom: 4,
    },

    pesoResultado: {
      fontSize: 34,
      fontWeight: '700',
      marginBottom: 12,
    },

    pendienteTitulo: {
      fontSize: 16,
      fontWeight: '700',
      color: '#9A6700',
      marginBottom: 8,
    },

    resultadoTexto: {
      fontSize: 14,
      lineHeight: 20,
      color: '#555555',
    },

    // ------------------------------------------------
    // TRAZABILIDAD
    // ------------------------------------------------

    trazabilidad: {
      marginTop: 16,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor:
        '#E0E0E0',
    },

    trazabilidadTitulo: {
      fontSize: 14,
      fontWeight: '700',
      marginBottom: 7,
    },

    trazabilidadTexto: {
      fontSize: 12,
      color: '#666666',
      marginTop: 4,
      lineHeight: 18,
    },

    // ------------------------------------------------
    // ADVERTENCIA PESO ESTIMADO
    // ------------------------------------------------

    advertenciaResultado: {
      backgroundColor:
        '#FFF3CD',
      borderRadius: 8,
      padding: 12,
      marginTop: 16,
    },

    advertenciaResultadoTexto: {
      fontSize: 12,
      color: '#664D03',
      lineHeight: 18,
      fontWeight: '600',
    },

    // ------------------------------------------------
    // ADVERTENCIA PESO > 30 KG
    // ------------------------------------------------

    advertenciaPesoAlto: {
      backgroundColor:
        '#FDECEC',
      borderRadius: 8,
      padding: 12,
      marginTop: 12,
      borderWidth: 1,
      borderColor:
        '#F5B7B1',
    },

    advertenciaPesoAltoTitulo: {
      fontSize: 13,
      fontWeight: '700',
      color: '#842029',
      marginBottom: 5,
    },

    advertenciaPesoAltoTexto: {
      fontSize: 12,
      color: '#842029',
      lineHeight: 18,
    },

    // ------------------------------------------------
    // USAR PESO
    // ------------------------------------------------

    usarBoton: {
      backgroundColor:
        '#2E7D32',
      borderRadius: 10,
      paddingVertical: 15,
      alignItems: 'center',
      marginTop: 16,
    },

    usarBotonTexto: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '700',
    },

    // ------------------------------------------------
    // VOLVER
    // ------------------------------------------------

    volverBoton: {
      paddingVertical: 18,
      alignItems: 'center',
      marginTop: 10,
    },

    volverTexto: {
      fontSize: 15,
      color: '#1976D2',
      fontWeight: '600',
    },
  });