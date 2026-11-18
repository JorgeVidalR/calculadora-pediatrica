import {
  useCallback,
  useState,
} from 'react';

import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  router,
  useFocusEffect,
  useLocalSearchParams,
} from 'expo-router';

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

import type {
  PerfilEstimacionHospital,
} from '../domain/patient/weightEstimationProfile';

import {
  obtenerFuenteEstimacionActiva,
  obtenerPerfilHospitalActivo,
} from '../domain/patient/weightEstimationSettings';

import type {
  FuenteEstimacionActiva,
} from '../domain/patient/weightEstimationSettings';

import {
  deserializarAlergias,
  serializarAlergias,
} from '../domain/patient/allergies';

import {
  guardarConsulta,
} from '../data/history/historyRepository';

// ==================================================
// PANTALLA
// ==================================================

export default function EstimarPesoScreen() {

  // ==================================================
  // PARÁMETROS
  // ==================================================

  const parametros =
    useLocalSearchParams<{
      alergias?: string | string[];
    }>();

  // ==================================================
  // ALERGIAS
  // ==================================================

  const alergias =
    deserializarAlergias(
      parametros.alergias
    );

  const alergiasSerializadas =
    serializarAlergias(
      alergias
    );

  // ==================================================
  // BASE DE DATOS
  // ==================================================

  const db =
    useSQLiteContext();

  // ==================================================
  // DATOS DEL PACIENTE
  // ==================================================

  const [
    edadAnios,
    setEdadAnios,
  ] =
    useState('');

  const [
    edadMeses,
    setEdadMeses,
  ] =
    useState('');

  const [
    estaturaCm,
    setEstaturaCm,
  ] =
    useState('');

  const [
    sexo,
    setSexo,
  ] =
    useState<
      SexoPaciente | null
    >(null);

  // ==================================================
  // RESULTADO
  // ==================================================

  const [
    resultadoEstimacion,
    setResultadoEstimacion,
  ] =
    useState<
      ResultadoEstimacionPeso | null
    >(null);

  // ==================================================
  // FUENTE DE ESTIMACIÓN ACTIVA
  // ==================================================

  const [
    fuenteActiva,
    setFuenteActiva,
  ] =
    useState<
      FuenteEstimacionActiva
    >(
      () =>
        obtenerFuenteEstimacionActiva()
    );

  const [
    perfilHospital,
    setPerfilHospital,
  ] =
    useState<
      PerfilEstimacionHospital | null
    >(
      () =>
        obtenerPerfilHospitalActivo()
    );

  // --------------------------------------------------
  // ACTUALIZAR AL VOLVER DESDE CONFIGURACIÓN
  // --------------------------------------------------

  useFocusEffect(
    useCallback(
      () => {

        setFuenteActiva(
          obtenerFuenteEstimacionActiva()
        );

        setPerfilHospital(
          obtenerPerfilHospitalActivo()
        );

        // Si cambió la fuente, cualquier resultado
        // anterior deja de representar la configuración
        // activa y debe calcularse nuevamente.

        setResultadoEstimacion(
          null
        );
      },
      []
    )
  );

  // ==================================================
  // DATOS VISUALES DE LA FUENTE
  // ==================================================

  const nombreFuenteActiva =
    fuenteActiva ===
      'hospital'
      ? perfilHospital?.nombre ??
        'Fuente institucional'
      : 'OMS / WHO';

  const versionFuenteActiva =
    fuenteActiva ===
      'hospital'
      ? perfilHospital?.version ??
        'Fuente institucional'
      : 'OMS 2006 + OMS 2007';

  // ==================================================
  // PESO ESTIMADO SOBRE 30 KG
  // ==================================================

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
    // VALIDAR RANGO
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
      // EDAD
      // --------------------------------------------

      const edad =
        obtenerEdadValida();

      if (
        edad === null
      ) {
        return;
      }

      // --------------------------------------------
      // SEXO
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
      // LONGITUD / ESTATURA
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
      // FUENTE DE ESTIMACIÓN
      // --------------------------------------------

      let resultado:
        ResultadoEstimacionPeso;

      if (
        fuenteActiva ===
        'hospital'
      ) {

        if (
          perfilHospital ===
          null
        ) {

          Alert.alert(
            'Fuente institucional no disponible',
            'La fuente hospitalaria está seleccionada, pero no existe un perfil institucional cargado. Vuelve a Configuración y carga nuevamente el archivo Excel.'
          );

          return;
        }

        resultado =
          estimarPeso({
            metodo:
              'perfil-hospital',

            perfil:
              perfilHospital,

            edadAnios:
              edad.anios,

            edadMeses:
              edad.meses,

            estaturaCm:
              estatura,

            sexo,
          });

      } else {

        resultado =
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
      }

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

      const fuentePeso =
        resultadoEstimacion.metodo ===
          'perfil-hospital'
          ? resultadoEstimacion
              .referenciaHospital
              ?.nombre ??
            'Fuente institucional'
          : 'OMS / WHO';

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

                  await guardarConsulta(
                    db,
                    peso,
                    'estimado',
                    alergias
                  );

                  router.push({
                    pathname:
                      '/reanimacion',

                    params: {
                      peso:
                        peso.toString(),

                      origenPeso:
                        'estimado',

                      fuentePeso:
                        fuentePeso,

                      alergias:
                        alergiasSerializadas,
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
  // ABRIR CONFIGURACIÓN
  // ==================================================

  const abrirConfiguracion =
    () => {

      router.push(
        '/configuracion-estimacion'
      );
    };

  // ==================================================
  // DESCRIPCIÓN DEL MÉTODO
  // ==================================================

  const obtenerNombreMetodo =
    (): string => {

      if (
        resultadoEstimacion
          ?.metodoReferencia ===
        'peso-longitud'
      ) {

        return (
          'Peso para longitud'
        );
      }

      if (
        resultadoEstimacion
          ?.metodoReferencia ===
        'peso-estatura'
      ) {

        return (
          'Peso para estatura'
        );
      }

      if (
        resultadoEstimacion
          ?.metodoReferencia ===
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
    <KeyboardAvoidingView
      style={
        styles.keyboardContainer
      }
      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : 'height'
      }
    >

      <ScrollView
        style={
          styles.container
        }
        contentContainerStyle={
          styles.contentContainer
        }
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets={
          Platform.OS === 'ios'
        }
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
          SOPORTE CLÍNICO
        </Text>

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
          Utiliza esta opción cuando no se disponga de un peso medido.
        </Text>
      </View>

      {/* ======================================== */}
      {/* FUENTE DE ESTIMACIÓN */}
      {/* ======================================== */}

      <View
        style={
          styles.perfilContainer
        }
      >

        <View
          style={
            styles.perfilEncabezado
          }
        >

          <View
            style={
              styles.perfilInformacion
            }
          >

            <Text
              style={
                styles.perfilEtiqueta
              }
            >
              FUENTE DE ESTIMACIÓN
            </Text>

            <Text
              style={
                styles.perfilNombre
              }
            >
              {nombreFuenteActiva}
            </Text>

            <Text
              style={
                styles.perfilVersion
              }
            >
              {versionFuenteActiva}
            </Text>

          </View>

          <Text
            style={
              styles.perfilEstado
            }
          >
            ACTIVO
          </Text>

        </View>

        <Pressable
          style={
            styles.configurarBoton
          }
          onPress={
            abrirConfiguracion
          }
        >

          <Text
            style={
              styles.configurarBotonTexto
            }
          >
            CONFIGURAR FUENTE DE ESTIMACIÓN
          </Text>

        </Pressable>

      </View>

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
          El resultado es una referencia estimada y no corresponde a un peso medido.
        </Text>

        <Text
          style={
            styles.advertenciaTexto
          }
        >
          Puede existir diferencia respecto del peso real.
        </Text>

        <Text
          style={
            styles.advertenciaTexto
          }
        >
          Fuente activa: {nombreFuenteActiva}.
        </Text>

        <Text
          style={
            styles.advertenciaTexto
          }
        >
          Disponible entre 0 años y 17 años 11 meses.
        </Text>

      </View>

      {/* ======================================== */}
      {/* ALERGIAS */}
      {/* ======================================== */}

      {alergias.length > 0 && (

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
            ⚠ Alergias declaradas
          </Text>

          <Text
            style={
              styles.alergiasDescripcion
            }
          >
            Estas alergias se conservarán al continuar:
          </Text>

          {alergias.map(
            (
              alergia,
              indice
            ) => (

              <Text
                key={
                  `${alergia}-${indice}`
                }
                style={
                  styles.alergiaNombre
                }
              >
                • {alergia}
              </Text>
            )
          )}

        </View>
      )}

      {/* ======================================== */}
      {/* FORMULARIO */}
      {/* ======================================== */}

      <View
        style={
          styles.formulario
        }
      >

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
                  Fuente de estimación:{' '}
                  {
                    resultadoEstimacion.metodo ===
                      'perfil-hospital'
                      ? resultadoEstimacion
                          .referenciaHospital
                          ?.nombre ??
                        'Fuente institucional'
                      : 'OMS / WHO'
                  }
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

                {resultadoEstimacion
                  .referenciaHospital && (

                  <>

                    <Text
                      style={
                        styles.trazabilidadTexto
                      }
                    >
                      Fuente:{' '}
                      {
                        resultadoEstimacion
                          .referenciaHospital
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
                          .referenciaHospital
                          .version
                      }
                    </Text>

                    <Text
                      style={
                        styles.trazabilidadTexto
                      }
                    >
                      Importada:{' '}
                      {
                        new Date(
                          resultadoEstimacion
                            .referenciaHospital
                            .fechaImportacion
                        ).toLocaleDateString(
                          'es-CL'
                        )
                      }
                    </Text>

                  </>
                )}

              </View>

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

              {(
                resultadoEstimacion
                  .referenciaOMS ||
                resultadoEstimacion
                  .referenciaHospital
              ) && (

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
                        ?.version ??
                      resultadoEstimacion
                        .referenciaHospital
                        ?.version ??
                      'No disponible'
                    }
                  </Text>

                </View>
              )}

            </>
          )}

        </View>
      )}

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

    </KeyboardAvoidingView>
  );
}

// ==================================================
// ESTILOS
// ==================================================

const styles =
  StyleSheet.create({

    keyboardContainer: {
      flex: 1,
      backgroundColor:
        '#EEF2F6',
    },

    container: {
      flex: 1,
      backgroundColor:
        '#EEF2F6',
    },

    contentContainer: {
      paddingHorizontal: 18,
      paddingTop: 28,
      paddingBottom: 140,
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
      color: '#DCEAF6',
      lineHeight: 17,
      maxWidth: '92%',
    },

    // ==================================================
    // FUENTE DE ESTIMACIÓN
    // ==================================================

    perfilContainer: {
      backgroundColor:
        '#FFFFFF',
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
      borderLeftWidth: 4,
      borderLeftColor:
        '#1565C0',
      borderRadius: 16,
      padding: 14,
      marginBottom: 14,
    },

    perfilEncabezado: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent:
        'space-between',
    },

    perfilInformacion: {
      flex: 1,
      paddingRight: 10,
    },

    perfilEtiqueta: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 0.6,
      color: '#1565C0',
    },

    perfilNombre: {
      fontSize: 17,
      fontWeight: '800',
      color: '#17202A',
      marginTop: 3,
    },

    perfilVersion: {
      fontSize: 10,
      color: '#667085',
      marginTop: 2,
    },

    perfilEstado: {
      fontSize: 9,
      fontWeight: '800',
      color: '#1B6B3A',
      backgroundColor:
        '#DFF3E7',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 20,
    },

    configurarBoton: {
      backgroundColor:
        '#F8FAFC',
      borderWidth: 1,
      borderColor:
        '#C8D6E5',
      borderRadius: 10,
      paddingVertical: 10,
      paddingHorizontal: 10,
      alignItems: 'center',
      marginTop: 11,
    },

    configurarBotonTexto: {
      color: '#0F4C81',
      fontSize: 10,
      fontWeight: '800',
      textAlign: 'center',
      letterSpacing: 0.3,
    },

    // ==================================================
    // ADVERTENCIA
    // ==================================================

    advertencia: {
      backgroundColor:
        '#FFF8E7',
      borderRadius: 12,
      padding: 12,
      marginBottom: 16,
      borderLeftWidth: 4,
      borderLeftColor:
        '#D8A600',
    },

    advertenciaTitulo: {
      fontSize: 11,
      fontWeight: '800',
      color: '#7A5700',
      marginBottom: 4,
    },

    advertenciaTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#7A5700',
      marginTop: 2,
    },

    // ==================================================
    // ALERGIAS
    // ==================================================

    alergiasContainer: {
      backgroundColor:
        '#FFF7F6',
      borderWidth: 1,
      borderColor:
        '#ECC9C5',
      borderLeftWidth: 4,
      borderLeftColor:
        '#B42318',
      borderRadius: 14,
      padding: 13,
      marginBottom: 16,
    },

    alergiasTitulo: {
      fontSize: 14,
      fontWeight: '800',
      color: '#9A2C25',
    },

    alergiasDescripcion: {
      fontSize: 11,
      lineHeight: 16,
      color: '#9A2C25',
      marginTop: 3,
      marginBottom: 5,
    },

    alergiaNombre: {
      fontSize: 13,
      fontWeight: '800',
      color: '#9A2C25',
      marginTop: 2,
    },

    // ==================================================
    // FORMULARIO
    // ==================================================

    formulario: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 16,
      padding: 14,
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
    },

    seccionTitulo: {
      fontSize: 15,
      fontWeight: '800',
      color: '#17202A',
      marginBottom: 8,
    },

    seccionSeparada: {
      marginTop: 16,
    },

    fila: {
      flexDirection: 'row',
      gap: 10,
    },

    campoMitad: {
      flex: 1,
    },

    label: {
      fontSize: 11,
      fontWeight: '700',
      color: '#475467',
      marginBottom: 5,
    },

    input: {
      borderWidth: 1,
      borderColor:
        '#D2DCE6',
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 11,
      fontSize: 14,
      color: '#17202A',
      backgroundColor:
        '#FFFFFF',
    },

    ayuda: {
      fontSize: 9,
      color: '#8A939D',
      marginTop: 4,
      lineHeight: 14,
    },

    sexoBoton: {
      flex: 1,
      borderWidth: 1,
      borderColor:
        '#D2DCE6',
      borderRadius: 10,
      paddingVertical: 12,
      alignItems: 'center',
      backgroundColor:
        '#F8FAFC',
    },

    sexoBotonSeleccionado: {
      borderColor:
        '#8FB7D8',
      backgroundColor:
        '#E6F0FA',
    },

    sexoTexto: {
      fontSize: 12,
      fontWeight: '700',
      color: '#344054',
    },

    sexoTextoSeleccionado: {
      color: '#0F4C81',
      fontWeight: '800',
    },

    calcularBoton: {
      backgroundColor:
        '#0F4C81',
      borderRadius: 11,
      paddingVertical: 13,
      paddingHorizontal: 12,
      alignItems: 'center',
      marginTop: 18,
    },

    calcularBotonTexto: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '800',
      textAlign: 'center',
      letterSpacing: 0.3,
    },

    // ==================================================
    // RESULTADO
    // ==================================================

    resultado: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 16,
      padding: 14,
      marginTop: 14,
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
      borderLeftWidth: 4,
      borderLeftColor:
        '#1565C0',
    },

    resultadoTitulo: {
      fontSize: 15,
      fontWeight: '800',
      color: '#17202A',
      marginBottom: 9,
    },

    resultadoEtiqueta: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 0.5,
      color: '#667085',
      marginBottom: 2,
    },

    pesoResultado: {
      fontSize: 38,
      lineHeight: 42,
      fontWeight: '800',
      color: '#0F4C81',
      marginBottom: 8,
    },

    pendienteTitulo: {
      fontSize: 14,
      fontWeight: '800',
      color: '#7A5700',
      marginBottom: 6,
    },

    resultadoTexto: {
      fontSize: 11,
      lineHeight: 16,
      color: '#667085',
    },

    trazabilidad: {
      marginTop: 12,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor:
        '#E7EBEF',
    },

    trazabilidadTitulo: {
      fontSize: 11,
      fontWeight: '800',
      color: '#344054',
      marginBottom: 4,
    },

    trazabilidadTexto: {
      fontSize: 9,
      color: '#7A8490',
      marginTop: 3,
      lineHeight: 14,
    },

    advertenciaResultado: {
      backgroundColor:
        '#FFF8E7',
      borderRadius: 9,
      padding: 9,
      marginTop: 12,
      borderLeftWidth: 3,
      borderLeftColor:
        '#D8A600',
    },

    advertenciaResultadoTexto: {
      fontSize: 10,
      color: '#7A5700',
      lineHeight: 15,
      fontWeight: '700',
    },

    advertenciaPesoAlto: {
      backgroundColor:
        '#FFF1F0',
      borderRadius: 9,
      padding: 9,
      marginTop: 9,
      borderLeftWidth: 4,
      borderLeftColor:
        '#B42318',
    },

    advertenciaPesoAltoTitulo: {
      fontSize: 11,
      fontWeight: '800',
      color: '#9A2C25',
      marginBottom: 3,
    },

    advertenciaPesoAltoTexto: {
      fontSize: 10,
      color: '#9A2C25',
      lineHeight: 15,
    },

    usarBoton: {
      backgroundColor:
        '#1F7A4D',
      borderRadius: 11,
      paddingVertical: 13,
      alignItems: 'center',
      marginTop: 12,
      borderWidth: 1,
      borderColor:
        '#17613C',
    },

    usarBotonTexto: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '800',
      letterSpacing: 0.3,
    },

    volverBoton: {
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: 8,
    },

    volverTexto: {
      fontSize: 12,
      color: '#344054',
      fontWeight: '700',
    },
  });
