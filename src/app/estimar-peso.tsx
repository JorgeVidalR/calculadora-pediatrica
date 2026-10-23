import { router } from 'expo-router';
import { useState } from 'react';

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
  estimarPeso,
  type MetodoEstimacionPeso,
  type SexoPaciente,
} from '@/domain/patient/estimatedWeight';

type Sexo = SexoPaciente | null;

export default function EstimarPesoScreen() {
  const [edadAnios, setEdadAnios] = useState('');
  const [edadMeses, setEdadMeses] = useState('');
  const [estaturaCm, setEstaturaCm] = useState('');
  const [sexo, setSexo] = useState<Sexo>(null);

  const [metodo, setMetodo] =
    useState<MetodoEstimacionPeso | null>(null);

  const [datosRevisados, setDatosRevisados] =
    useState(false);

  const [
    resultadoEstimacion,
    setResultadoEstimacion,
  ] = useState<
    ReturnType<typeof estimarPeso> | null
  >(null);

  function convertirNumero(
    valor: string
  ): number {
    return Number(
      valor.replace(',', '.')
    );
  }

  function limpiarResultado() {
    setDatosRevisados(false);
    setResultadoEstimacion(null);
  }

  function seleccionarMetodo(
    nuevoMetodo: MetodoEstimacionPeso
  ) {
    setMetodo(nuevoMetodo);

    // Limpiamos el resultado anterior.
    limpiarResultado();
  }

  function revisarDatos() {
    // -----------------------------------
    // MÉTODO NO SELECCIONADO
    // -----------------------------------

    if (!metodo) {
      Alert.alert(
        'Método requerido',
        'Selecciona un método de estimación.'
      );

      return;
    }

    // -----------------------------------
    // ESTIMACIÓN POR EDAD
    // -----------------------------------

    if (metodo === 'edad') {
      const anios =
        convertirNumero(
          edadAnios || '0'
        );

      const meses =
        convertirNumero(
          edadMeses || '0'
        );

      if (
        Number.isNaN(anios) ||
        Number.isNaN(meses)
      ) {
        Alert.alert(
          'Datos inválidos',
          'Ingresa solamente valores numéricos.'
        );

        return;
      }

      if (
        anios < 0 ||
        !Number.isInteger(anios)
      ) {
        Alert.alert(
          'Edad inválida',
          'Los años deben ser un número entero mayor o igual a 0.'
        );

        return;
      }

      if (
        meses < 0 ||
        meses > 11 ||
        !Number.isInteger(meses)
      ) {
        Alert.alert(
          'Meses inválidos',
          'Los meses deben estar entre 0 y 11.'
        );

        return;
      }

      if (
        anios === 0 &&
        meses === 0
      ) {
        Alert.alert(
          'Edad requerida',
          'Ingresa la edad del paciente.'
        );

        return;
      }

      const resultado =
        estimarPeso({
          metodo: 'edad',
          edadAnios: anios,
          edadMeses: meses,
        });

      setResultadoEstimacion(
        resultado
      );

      setDatosRevisados(true);

      return;
    }

    // -----------------------------------
    // ESTIMACIÓN POR ESTATURA + SEXO
    // -----------------------------------

    if (
      metodo ===
      'estatura-sexo'
    ) {
      const estatura =
        convertirNumero(
          estaturaCm
        );

      if (
        Number.isNaN(estatura) ||
        estatura <= 0
      ) {
        Alert.alert(
          'Estatura inválida',
          'Ingresa una estatura o longitud mayor que 0 cm.'
        );

        return;
      }

      if (!sexo) {
        Alert.alert(
          'Sexo requerido',
          'Selecciona el sexo del paciente.'
        );

        return;
      }

      const resultado =
        estimarPeso({
          metodo:
            'estatura-sexo',
          estaturaCm: estatura,
          sexo,
        });

      setResultadoEstimacion(
        resultado
      );

      setDatosRevisados(true);
    }
  }

  return (
    <SafeAreaView
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={
          styles.contenido
        }
        keyboardShouldPersistTaps="handled"
      >
        {/* TÍTULO */}

        <Text style={styles.titulo}>
          Peso desconocido
        </Text>

        <Text
          style={styles.descripcion}
        >
          Selecciona un método de
          estimación e ingresa los datos
          disponibles del paciente.
        </Text>

        {/* ADVERTENCIA */}

        <View
          style={styles.advertencia}
        >
          <Text
            style={
              styles.advertenciaTitulo
            }
          >
            ⚠ Estimación todavía no
            habilitada
          </Text>

          <Text
            style={
              styles.advertenciaTexto
            }
          >
            Actualmente faltan las
            tablas clínicas necesarias
            para realizar una estimación
            validada del peso.
          </Text>
        </View>

        {/* SELECCIÓN DEL MÉTODO */}

        <Text
          style={styles.seccionTitulo}
        >
          Método de estimación
        </Text>

        <View
          style={
            styles.metodosContainer
          }
        >
          {/* POR EDAD */}

          <Pressable
            style={[
              styles.botonMetodo,

              metodo === 'edad' &&
                styles.botonMetodoSeleccionado,
            ]}
            onPress={() =>
              seleccionarMetodo(
                'edad'
              )
            }
          >
            <Text
              style={[
                styles.textoMetodo,

                metodo === 'edad' &&
                  styles.textoMetodoSeleccionado,
              ]}
            >
              POR EDAD
            </Text>

            <Text
              style={[
                styles.descripcionMetodo,

                metodo === 'edad' &&
                  styles.textoMetodoSeleccionado,
              ]}
            >
              Peso ideal según edad
            </Text>
          </Pressable>

          {/* POR ESTATURA + SEXO */}

          <Pressable
            style={[
              styles.botonMetodo,

              metodo ===
                'estatura-sexo' &&
                styles.botonMetodoSeleccionado,
            ]}
            onPress={() =>
              seleccionarMetodo(
                'estatura-sexo'
              )
            }
          >
            <Text
              style={[
                styles.textoMetodo,

                metodo ===
                  'estatura-sexo' &&
                  styles.textoMetodoSeleccionado,
              ]}
            >
              ESTATURA + SEXO
            </Text>

            <Text
              style={[
                styles.descripcionMetodo,

                metodo ===
                  'estatura-sexo' &&
                  styles.textoMetodoSeleccionado,
              ]}
            >
              Peso ideal según estatura
              y sexo
            </Text>
          </Pressable>
        </View>

        {/* ================================= */}
        {/* CAMPOS DEL MÉTODO POR EDAD        */}
        {/* ================================= */}

        {metodo === 'edad' && (
          <>
            <Text
              style={
                styles.seccionTitulo
              }
            >
              Edad del paciente
            </Text>

            <View
              style={
                styles.filaEdad
              }
            >
              <View
                style={
                  styles.campoEdad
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
                  placeholder="Ej: 4"
                />
              </View>

              <View
                style={
                  styles.campoEdad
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
                  placeholder="0 - 11"
                />
              </View>
            </View>
          </>
        )}

        {/* ================================= */}
        {/* CAMPOS ESTATURA + SEXO            */}
        {/* ================================= */}

        {metodo ===
          'estatura-sexo' && (
          <>
            <Text
              style={
                styles.seccionTitulo
              }
            >
              Datos del paciente
            </Text>

            <Text
              style={styles.label}
            >
              Estatura / longitud (cm)
            </Text>

            <TextInput
              style={styles.input}
              value={estaturaCm}
              onChangeText={(
                valor
              ) => {
                setEstaturaCm(
                  valor
                );

                limpiarResultado();
              }}
              keyboardType="decimal-pad"
              placeholder="Ej: 104"
            />

            <Text
              style={
                styles.seccionTitulo
              }
            >
              Sexo
            </Text>

            <View
              style={
                styles.sexoContainer
              }
            >
              <Pressable
                style={[
                  styles.botonSexo,

                  sexo ===
                    'femenino' &&
                    styles.botonSexoSeleccionado,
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
                    styles.textoSexo,

                    sexo ===
                      'femenino' &&
                      styles.textoSexoSeleccionado,
                  ]}
                >
                  Femenino
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.botonSexo,

                  sexo ===
                    'masculino' &&
                    styles.botonSexoSeleccionado,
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
                    styles.textoSexo,

                    sexo ===
                      'masculino' &&
                      styles.textoSexoSeleccionado,
                  ]}
                >
                  Masculino
                </Text>
              </Pressable>
            </View>
          </>
        )}

        {/* BOTÓN REVISAR */}

        {metodo && (
          <Pressable
            style={
              styles.botonRevisar
            }
            onPress={
              revisarDatos
            }
          >
            <Text
              style={
                styles.textoBotonRevisar
              }
            >
              REVISAR DATOS
            </Text>
          </Pressable>
        )}

        {/* ================================= */}
        {/* RESULTADO                         */}
        {/* ================================= */}

        {datosRevisados &&
          resultadoEstimacion && (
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
                Datos registrados
              </Text>

              {/* RESULTADO POR EDAD */}

              {metodo ===
                'edad' && (
                <Text
                  style={
                    styles.resultadoDato
                  }
                >
                  Edad:{' '}
                  {edadAnios ||
                    '0'}{' '}
                  años y{' '}
                  {edadMeses ||
                    '0'}{' '}
                  meses
                </Text>
              )}

              {/* RESULTADO ESTATURA + SEXO */}

              {metodo ===
                'estatura-sexo' && (
                <>
                  <Text
                    style={
                      styles.resultadoDato
                    }
                  >
                    Estatura /
                    longitud:{' '}
                    {estaturaCm} cm
                  </Text>

                  <Text
                    style={
                      styles.resultadoDato
                    }
                  >
                    Sexo:{' '}
                    {sexo ===
                    'femenino'
                      ? 'Femenino'
                      : 'Masculino'}
                  </Text>
                </>
              )}

              <View
                style={
                  styles.pendiente
                }
              >
                <Text
                  style={
                    styles.pendienteTitulo
                  }
                >
                  Peso estimado
                </Text>

                {resultadoEstimacion.estado ===
                  'pendiente' && (
                  <>
                    <Text
                      style={
                        styles.pendienteValor
                      }
                    >
                      Pendiente de
                      validación clínica
                    </Text>

                    <Text
                      style={
                        styles.pendienteTexto
                      }
                    >
                      {
                        resultadoEstimacion.observacion
                      }
                    </Text>

                    {resultadoEstimacion.trazabilidad && (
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
                                Información de la tabla
                            </Text>

                            <Text
                                style={
                                    styles.trazabilidadTexto
                                }
                            >
                                Estado:{' '}
                                {
                                    resultadoEstimacion
                                        .trazabilidad.estado ===
                                    'validada'
                                        ? 'Validada'
                                        : 'Pendiente de validación'
                                    }
                            </Text>

                            <Text
                                style={
                                    styles.trazabilidadTexto
                                }
                            >
                                Fuente:{' '}
                                {
                                    resultadoEstimacion
                                        .trazabilidad.fuente ??
                                    'No registrada'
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
                                        .trazabilidad.version ??
                                    'No registrada'
                                }
                            </Text>
                        </View>
                    )}


                  </>
                )}

                {resultadoEstimacion.estado ===
                  'calculado' &&
                  resultadoEstimacion.pesoKg !==
                    null && (
                    <>
                      <Text
                        style={
                          styles.pendienteValor
                        }
                      >
                        {resultadoEstimacion.pesoKg.toFixed(
                          1
                        )}{' '}
                        kg
                      </Text>

                      <Text
                        style={
                          styles.pendienteTexto
                        }
                      >
                        Método:{' '}
                        {
                          resultadoEstimacion.metodo
                        }
                      </Text>
                    </>
                  )}
              </View>
            </View>
          )}

        {/* VOLVER */}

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
              styles.textoBotonVolver
            }
          >
            VOLVER
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

    trazabilidad: {
        marginTop: 14,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
    },

    trazabilidadTitulo: {
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 6,
    },

    trazabilidadTexto: {
        fontSize: 12,
        color: '#666666',
        marginTop: 3,
    },

    
    container: {
        flex: 1,
        backgroundColor: '#F5F7FA',
    },

  contenido: {
    padding: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },

  titulo: {
    fontSize: 30,
    fontWeight: '700',
    marginBottom: 12,
  },

  descripcion: {
    fontSize: 15,
    color: '#555555',
    lineHeight: 22,
    marginBottom: 20,
  },

  advertencia: {
    backgroundColor: '#FFF8E1',
    borderRadius: 12,
    padding: 16,
    marginBottom: 26,
  },

  advertenciaTitulo: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },

  advertenciaTexto: {
    fontSize: 14,
    lineHeight: 20,
    color: '#555555',
  },

  seccionTitulo: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
    marginTop: 4,
  },

  // MÉTODOS

  metodosContainer: {
    gap: 12,
    marginBottom: 26,
  },

  botonMetodo: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#B8C0CC',
    borderRadius: 12,
    padding: 16,
  },

  botonMetodoSeleccionado: {
    backgroundColor: '#1565C0',
    borderColor: '#1565C0',
  },

  textoMetodo: {
    fontSize: 16,
    fontWeight: '700',
  },

  descripcionMetodo: {
    fontSize: 13,
    color: '#666666',
    marginTop: 4,
  },

  textoMetodoSeleccionado: {
    color: '#FFFFFF',
  },

  // CAMPOS

  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    color: '#444444',
  },

  filaEdad: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },

  campoEdad: {
    flex: 1,
  },

  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#B8C0CC',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 16,
    marginBottom: 18,
  },

  sexoContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },

  botonSexo: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#B8C0CC',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },

  botonSexoSeleccionado: {
    backgroundColor: '#1565C0',
    borderColor: '#1565C0',
  },

  textoSexo: {
    fontSize: 16,
    fontWeight: '600',
  },

  textoSexoSeleccionado: {
    color: '#FFFFFF',
  },

  // BOTÓN REVISAR

  botonRevisar: {
    backgroundColor: '#1565C0',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },

  textoBotonRevisar: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },

  // RESULTADO

  resultado: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    marginTop: 22,
  },

  resultadoTitulo: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 14,
  },

  resultadoDato: {
    fontSize: 15,
    marginBottom: 8,
  },

  pendiente: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },

  pendienteTitulo: {
    fontSize: 14,
    color: '#666666',
  },

  pendienteValor: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 4,
  },

  pendienteTexto: {
    fontSize: 13,
    lineHeight: 19,
    color: '#666666',
    marginTop: 8,
  },

  // VOLVER

  botonVolver: {
    marginTop: 24,
    borderWidth: 1,
    borderColor: '#1565C0',
    borderRadius: 12,
    paddingVertical: 15,
  },

  textoBotonVolver: {
    color: '#1565C0',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 16,
  },
});