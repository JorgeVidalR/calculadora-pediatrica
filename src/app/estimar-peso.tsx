import {
  useCallback,
  useState,
} from 'react';

import {
  Alert,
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

import {
  PERFIL_OMS_PREDETERMINADO,
} from '../domain/patient/weightEstimationProfile';

import type {
  PerfilEstimacion,
} from '../domain/patient/weightEstimationProfile';

import {
  obtenerPerfilActivo,
} from '../data/weightEstimation/weightEstimationProfileRepository';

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
  // PERFIL ACTIVO
  // ==================================================

  const [
    perfilActivo,
    setPerfilActivo,
  ] =
    useState<PerfilEstimacion>(
      PERFIL_OMS_PREDETERMINADO
    );

  const [
    cargandoPerfil,
    setCargandoPerfil,
  ] =
    useState(true);

  // ==================================================
  // CARGAR PERFIL ACTIVO
  // ==================================================

  const cargarPerfilActivo =
    useCallback(
      async () => {

        try {

          setCargandoPerfil(
            true
          );

          const perfil =
            await obtenerPerfilActivo(
              db
            );

          setPerfilActivo(
            perfil
          );

          // Si el usuario vuelve desde configuración,
          // eliminamos cualquier resultado obtenido
          // con el perfil anterior.
          setResultadoEstimacion(
            null
          );

        } catch (error) {

          console.error(
            'Error cargando perfil activo:',
            error
          );

          // Respaldo seguro.
          setPerfilActivo(
            PERFIL_OMS_PREDETERMINADO
          );

          setResultadoEstimacion(
            null
          );

        } finally {

          setCargandoPerfil(
            false
          );
        }
      },
      [
        db,
      ]
    );

  // ==================================================
  // RECARGAR AL ENTRAR / VOLVER DE CONFIGURACIÓN
  // ==================================================

  useFocusEffect(
    useCallback(
      () => {

        void cargarPerfilActivo();

      },
      [
        cargarPerfilActivo,
      ]
    )
  );

  // ==================================================
  // PESO ESTIMADO SOBRE 30 KG
  // ==================================================

  const pesoEstimadoSobre30 =
    resultadoEstimacion !== null &&
    resultadoEstimacion.estado ===
      'calculado' &&
    resultadoEstimacion.pesoKg !==
      null &&
    resultadoEstimacion.pesoKg >
      30;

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

    const meses =
      edadMeses.trim() === ''
        ? 0
        : convertirNumero(
            edadMeses
          );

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
      // PERFIL
      // --------------------------------------------

      if (
        cargandoPerfil
      ) {

        Alert.alert(
          'Perfil en carga',
          'Espere a que termine de cargarse el método de estimación.'
        );

        return;
      }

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

      // ==================================================
      // PERFIL HOSPITAL
      // ==================================================

      if (
        perfilActivo.tipo ===
        'hospital'
      ) {

        const resultado =
          estimarPeso({

            metodo:
              'perfil-hospital',

            edadAnios:
              edad.anios,

            edadMeses:
              edad.meses,

            estaturaCm:
              estatura,

            sexo,

            perfil:
              perfilActivo,
          });

        setResultadoEstimacion(
          resultado
        );

        return;
      }

      // ==================================================
      // OMS
      // ==================================================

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

      const nombrePerfilResultado =
        resultadoEstimacion.metodo ===
          'perfil-hospital'
          ? (
              resultadoEstimacion
                .referenciaHospital
                ?.nombre ??
              'Perfil hospital'
            )
          : 'OMS / WHO';

      Alert.alert(
        'Usar peso estimado',
        `Se utilizarán ${peso} kg para realizar los cálculos clínicos de la aplicación.\n\nPerfil utilizado: ${nombrePerfilResultado}\n\nEste valor es una estimación de referencia y no corresponde a un peso medido.`,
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
  // NOMBRE DEL MÉTODO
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
  // DATOS VISUALES DEL PERFIL
  // ==================================================

  const nombrePerfilActivo =
    perfilActivo.tipo ===
      'hospital'
      ? perfilActivo.nombre
      : 'OMS / WHO';

  const versionPerfilActivo =
    perfilActivo.tipo ===
      'hospital'
      ? perfilActivo.version
      : 'OMS 2006 + OMS 2007';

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
      keyboardShouldPersistTaps="handled"
    >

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
      {/* PERFIL ACTIVO */}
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
              MÉTODO DE ESTIMACIÓN ACTUAL
            </Text>

            <Text
              style={
                styles.perfilNombre
              }
            >
              {
                cargandoPerfil
                  ? 'Cargando...'
                  : nombrePerfilActivo
              }
            </Text>

            <Text
              style={
                styles.perfilVersion
              }
            >
              {
                cargandoPerfil
                  ? 'Verificando perfil activo'
                  : versionPerfilActivo
              }
            </Text>

            {!cargandoPerfil &&
              perfilActivo.tipo ===
                'hospital' && (

              <Text
                style={
                  styles.perfilFuente
                }
              >
                Fuente: {
                  perfilActivo.fuente
                }
              </Text>
            )}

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
            CONFIGURAR MÉTODO DE ESTIMACIÓN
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
          El resultado se obtiene a
          partir del perfil de referencia
          seleccionado y no corresponde a
          un peso medido directamente al
          paciente.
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
          {
            perfilActivo.tipo ===
              'hospital'
              ? 'El perfil activo corresponde a referencias institucionales importadas. Solo se utilizarán coincidencias exactas disponibles en sus tablas.'
              : 'El perfil activo corresponde a las referencias OMS.'
          }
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
            Estas alergias se conservarán
            al utilizar el peso estimado:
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

        {/* SEXO */}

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

        {/* LONGITUD / ESTATURA */}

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
          style={[
            styles.calcularBoton,

            cargandoPerfil &&
              styles.botonDeshabilitado,
          ]}
          disabled={
            cargandoPerfil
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
            {
              cargandoPerfil
                ? 'CARGANDO PERFIL...'
                : 'CALCULAR PESO DE REFERENCIA'
            }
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

              {/* TRAZABILIDAD */}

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
                  Perfil:{' '}
                  {
                    resultadoEstimacion.metodo ===
                      'perfil-hospital'
                      ? (
                          resultadoEstimacion
                            .referenciaHospital
                            ?.nombre ??
                          'Perfil hospital'
                        )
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
                      Importado:{' '}
                      {
                        resultadoEstimacion
                          .referenciaHospital
                          .fechaImportacion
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

              {(resultadoEstimacion
                .referenciaOMS ||
                resultadoEstimacion
                  .referenciaHospital) && (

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

                  {resultadoEstimacion
                    .referenciaOMS && (

                    <Text
                      style={
                        styles.trazabilidadTexto
                      }
                    >
                      OMS / WHO — {
                        resultadoEstimacion
                          .referenciaOMS
                          .version
                      }
                    </Text>
                  )}

                  {resultadoEstimacion
                    .referenciaHospital && (

                    <>

                      <Text
                        style={
                          styles.trazabilidadTexto
                        }
                      >
                        {
                          resultadoEstimacion
                            .referenciaHospital
                            .nombre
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

                    </>
                  )}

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

    perfilContainer: {
      backgroundColor:
        '#E8F1FB',
      borderWidth: 1,
      borderColor:
        '#B8D4F0',
      borderRadius: 12,
      padding: 16,
      marginBottom: 18,
    },

    perfilEncabezado: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent:
        'space-between',
    },

    perfilInformacion: {
      flex: 1,
      paddingRight: 12,
    },

    perfilEtiqueta: {
      fontSize: 11,
      fontWeight: '700',
      color: '#1565C0',
    },

    perfilNombre: {
      fontSize: 19,
      fontWeight: '700',
      marginTop: 4,
    },

    perfilVersion: {
      fontSize: 13,
      color: '#555555',
      marginTop: 2,
    },

    perfilFuente: {
      fontSize: 12,
      color: '#666666',
      marginTop: 4,
    },

    perfilEstado: {
      fontSize: 11,
      fontWeight: '700',
      color: '#2E7D32',
      backgroundColor:
        '#E8F5E9',
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: 6,
    },

    configurarBoton: {
      backgroundColor:
        '#FFFFFF',
      borderWidth: 1,
      borderColor:
        '#1565C0',
      borderRadius: 9,
      paddingVertical: 12,
      paddingHorizontal: 10,
      alignItems: 'center',
      marginTop: 14,
    },

    configurarBotonTexto: {
      color: '#1565C0',
      fontSize: 13,
      fontWeight: '700',
      textAlign: 'center',
    },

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

    alergiasContainer: {
      backgroundColor:
        '#FDECEC',
      borderWidth: 1,
      borderColor:
        '#F5B7B1',
      borderRadius: 12,
      padding: 16,
      marginBottom: 20,
    },

    alergiasTitulo: {
      fontSize: 16,
      fontWeight: '700',
      color: '#842029',
    },

    alergiasDescripcion: {
      fontSize: 13,
      lineHeight: 18,
      color: '#842029',
      marginTop: 5,
      marginBottom: 7,
    },

    alergiaNombre: {
      fontSize: 14,
      fontWeight: '600',
      color: '#842029',
      marginTop: 3,
    },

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

    calcularBoton: {
      backgroundColor:
        '#1976D2',
      borderRadius: 10,
      paddingVertical: 15,
      paddingHorizontal: 12,
      alignItems: 'center',
      marginTop: 24,
    },

    botonDeshabilitado: {
      opacity: 0.6,
    },

    calcularBotonTexto: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '700',
      textAlign: 'center',
    },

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