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
  edadDentroDeRangoEstimacion,
  estimarPeso,
} from '../domain/patient/estimatedWeight';

import type {
  MetodoEstimacionPeso,
  ResultadoEstimacionPeso,
  SexoPaciente,
} from '../domain/patient/estimatedWeight';

export default function EstimarPesoScreen() {
  const [metodo, setMetodo] =
    useState<MetodoEstimacionPeso | null>(
      null
    );

  const [edadAnios, setEdadAnios] =
    useState('');

  const [edadMeses, setEdadMeses] =
    useState('');

  const [estaturaCm, setEstaturaCm] =
    useState('');

  const [sexo, setSexo] =
    useState<SexoPaciente | null>(
      null
    );

  const [
    resultadoEstimacion,
    setResultadoEstimacion,
  ] =
    useState<ResultadoEstimacionPeso | null>(
      null
    );

  // --------------------------------------------------
  // CONVERTIR TEXTO A NÚMERO
  // --------------------------------------------------

  const convertirNumero = (
    valor: string
  ): number => {
    if (valor.trim() === '') {
      return Number.NaN;
    }

    return Number(
      valor.replace(',', '.')
    );
  };

  // --------------------------------------------------
  // LIMPIAR RESULTADO
  // --------------------------------------------------

  const limpiarResultado = () => {
    setResultadoEstimacion(null);
  };

  // --------------------------------------------------
  // SELECCIONAR MÉTODO
  // --------------------------------------------------

  const seleccionarMetodo = (
    nuevoMetodo: MetodoEstimacionPeso
  ) => {
    setMetodo(nuevoMetodo);

    limpiarResultado();
  };

  // --------------------------------------------------
  // VALIDAR EDAD
  // --------------------------------------------------

  const obtenerEdadValida = ():
    | {
        anios: number;
        meses: number;
      }
    | null => {
    const anios =
      convertirNumero(edadAnios);

    const meses =
        edadMeses.trim() === ''
            ? 0
            : convertirNumero(edadMeses);

    // Deben ingresarse números enteros.
    if (
      !Number.isInteger(anios) ||
      !Number.isInteger(meses)
    ) {
      setResultadoEstimacion(null);

      Alert.alert(
        'Edad inválida',
        'Ingresa la edad utilizando años y meses completos.'
      );

      return null;
    }

    // No permitir meses fuera de 0 a 11.
    if (
      meses < 0 ||
      meses > 11
    ) {
      setResultadoEstimacion(null);

      Alert.alert(
        'Meses inválidos',
        'Los meses deben estar entre 0 y 11.'
      );

      return null;
    }

    // No permitir edades negativas.
    if (anios < 0) {
      setResultadoEstimacion(null);

      Alert.alert(
        'Edad inválida',
        'La edad no puede ser negativa.'
      );

      return null;
    }

    // BLOQUEO PEDIÁTRICO.
    // Se permite hasta 17 años y 11 meses.
    if (
      !edadDentroDeRangoEstimacion(
        anios,
        meses
      )
    ) {
      setResultadoEstimacion(null);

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

  // --------------------------------------------------
  // REVISAR DATOS
  // --------------------------------------------------

  const revisarDatos = () => {
    // Primero debe existir un método.
    if (metodo === null) {
      setResultadoEstimacion(null);

      Alert.alert(
        'Método requerido',
        'Selecciona un método para estimar el peso.'
      );

      return;
    }

    // Validamos la edad antes de
    // realizar cualquier cálculo.
    const edad =
      obtenerEdadValida();

    // Si la edad es inválida,
    // DETENEMOS completamente la función.
    if (edad === null) {
      return;
    }

    // ------------------------------------------------
    // MÉTODO 1: POR EDAD
    // ------------------------------------------------

    if (metodo === 'edad') {
      const resultado =
        estimarPeso({
          metodo: 'edad',

          edadAnios:
            edad.anios,

          edadMeses:
            edad.meses,
        });

      setResultadoEstimacion(
        resultado
      );

      return;
    }

    // ------------------------------------------------
    // MÉTODO 2: ESTATURA + SEXO
    // ------------------------------------------------

    const estatura =
      convertirNumero(
        estaturaCm
      );

    if (
      !Number.isFinite(estatura) ||
      estatura <= 0
    ) {
      setResultadoEstimacion(null);

      Alert.alert(
        'Estatura inválida',
        'Ingresa una estatura válida en centímetros.'
      );

      return;
    }

    if (sexo === null) {
      setResultadoEstimacion(null);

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

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={
        styles.contentContainer
      }
    >
      <Text style={styles.titulo}>
        Estimar peso
      </Text>

      <Text
        style={styles.subtitulo}
      >
        Utiliza esta opción solamente
        cuando no se conozca el peso
        medido del paciente.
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
          ⚠ PESO ESTIMADO
        </Text>

        <Text
          style={
            styles.advertenciaTexto
          }
        >
          El resultado obtenido será una
          estimación y no corresponde a
          un peso medido.
        </Text>

        <Text
          style={
            styles.advertenciaTexto
          }
        >
          La estimación está limitada a
          pacientes desde 0 años hasta
          17 años y 11 meses.
        </Text>
      </View>

      {/* SELECCIÓN DE MÉTODO */}

      <Text
        style={styles.seccionTitulo}
      >
        Método de estimación
      </Text>

      <Pressable
        style={[
          styles.metodoBoton,

          metodo === 'edad' &&
            styles.metodoBotonSeleccionado,
        ]}
        onPress={() =>
          seleccionarMetodo('edad')
        }
      >
        <Text
          style={[
            styles.metodoTitulo,

            metodo === 'edad' &&
              styles.metodoTituloSeleccionado,
          ]}
        >
          POR EDAD
        </Text>

        <Text
          style={
            styles.metodoDescripcion
          }
        >
          Estimación utilizando la edad
          del paciente.
        </Text>
      </Pressable>

      <Pressable
        style={[
          styles.metodoBoton,

          metodo ===
            'estatura-sexo' &&
            styles.metodoBotonSeleccionado,
        ]}
        onPress={() =>
          seleccionarMetodo(
            'estatura-sexo'
          )
        }
      >
        <Text
          style={[
            styles.metodoTitulo,

            metodo ===
              'estatura-sexo' &&
              styles.metodoTituloSeleccionado,
          ]}
        >
          ESTATURA + SEXO
        </Text>

        <Text
          style={
            styles.metodoDescripcion
          }
        >
          Estimación utilizando edad,
          estatura y sexo del paciente.
        </Text>
      </Pressable>

      {/* FORMULARIO */}

      {metodo !== null && (
        <View
          style={styles.formulario}
        >
          <Text
            style={
              styles.seccionTitulo
            }
          >
            Edad del paciente
          </Text>

          <View style={styles.fila}>
            <View
              style={
                styles.campoMitad
              }
            >
              <Text
                style={styles.label}
              >
                Años
              </Text>

              <TextInput
                style={styles.input}
                value={edadAnios}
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
                styles.campoMitad
              }
            >
              <Text
                style={styles.label}
              >
                Meses
              </Text>

              <TextInput
                style={styles.input}
                value={edadMeses}
                onChangeText={(
                  valor
                ) => {
                  setEdadMeses(
                    valor
                  );

                  limpiarResultado();
                }}
                keyboardType="number-pad"
                placeholder="0 a 11"
              />
            </View>
          </View>

          {/* ESTATURA + SEXO */}

          {metodo ===
            'estatura-sexo' && (
            <>
              <Text
                style={[
                  styles.label,
                  styles.labelSeparado,
                ]}
              >
                Estatura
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
                style={[
                  styles.label,
                  styles.labelSeparado,
                ]}
              >
                Sexo
              </Text>

              <View
                style={styles.fila}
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
                    style={
                      styles.sexoTexto
                    }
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
                    style={
                      styles.sexoTexto
                    }
                  >
                    Masculino
                  </Text>
                </Pressable>
              </View>
            </>
          )}

          <Pressable
            style={
              styles.revisarBoton
            }
            onPress={revisarDatos}
          >
            <Text
              style={
                styles.revisarBotonTexto
              }
            >
              REVISAR DATOS
            </Text>
          </Pressable>
        </View>
      )}

      {/* RESULTADO */}

      {resultadoEstimacion !==
        null && (
        <View
          style={styles.resultado}
        >
          <Text
            style={
              styles.resultadoTitulo
            }
          >
            Resultado
          </Text>

          {resultadoEstimacion.estado ===
          'calculado' ? (
            <>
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
            </>
          ) : (
            <>
              <Text
                style={
                  styles.pendienteTitulo
                }
              >
                Pendiente de validación
                clínica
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
            </>
          )}

          {/* TRAZABILIDAD */}

          {resultadoEstimacion
            .trazabilidad !==
            null && (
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
                {resultadoEstimacion
                  .trazabilidad
                  .estado ===
                'validada'
                  ? 'Validada'
                  : 'Pendiente de validación'}
              </Text>

              <Text
                style={
                  styles.trazabilidadTexto
                }
              >
                Método:{' '}
                {resultadoEstimacion
                  .trazabilidad
                  .metodo ===
                'edad'
                  ? 'Peso según edad'
                  : 'Peso según estatura y sexo'}
              </Text>

              <Text
                style={
                  styles.trazabilidadTexto
                }
              >
                Fuente:{' '}
                {resultadoEstimacion
                  .trazabilidad
                  .fuente ??
                  'No registrada'}
              </Text>

              <Text
                style={
                  styles.trazabilidadTexto
                }
              >
                Versión:{' '}
                {resultadoEstimacion
                  .trazabilidad
                  .version ??
                  'No registrada'}
              </Text>

              <Text
                style={
                  styles.trazabilidadTexto
                }
              >
                Fecha de validación:{' '}
                {resultadoEstimacion
                  .trazabilidad
                  .fechaValidacion ??
                  'No registrada'}
              </Text>

              <Text
                style={
                  styles.trazabilidadTexto
                }
              >
                Responsable:{' '}
                {resultadoEstimacion
                  .trazabilidad
                  .responsableValidacion ??
                  'No registrado'}
              </Text>
            </View>
          )}
        </View>
      )}

      {/* VOLVER */}

      <Pressable
        style={styles.volverBoton}
        onPress={() =>
          router.back()
        }
      >
        <Text
          style={styles.volverTexto}
        >
          Volver
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles =
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#F5F5F5',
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

    advertencia: {
      backgroundColor: '#FFF3CD',
      borderWidth: 1,
      borderColor: '#FFE69C',
      borderRadius: 12,
      padding: 16,
      marginBottom: 24,
    },

    advertenciaTitulo: {
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 8,
      color: '#664D03',
    },

    advertenciaTexto: {
      fontSize: 13,
      lineHeight: 19,
      color: '#664D03',
      marginTop: 3,
    },

    seccionTitulo: {
      fontSize: 17,
      fontWeight: '700',
      marginBottom: 12,
      marginTop: 6,
    },

    metodoBoton: {
      backgroundColor: '#FFFFFF',
      borderWidth: 2,
      borderColor: '#DDDDDD',
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
    },

    metodoBotonSeleccionado: {
      borderColor: '#1976D2',
      backgroundColor: '#EAF4FF',
    },

    metodoTitulo: {
      fontSize: 16,
      fontWeight: '700',
      color: '#222222',
    },

    metodoTituloSeleccionado: {
      color: '#0D47A1',
    },

    metodoDescripcion: {
      fontSize: 13,
      color: '#666666',
      marginTop: 5,
      lineHeight: 18,
    },

    formulario: {
      marginTop: 12,
      backgroundColor: '#FFFFFF',
      borderRadius: 12,
      padding: 16,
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

    labelSeparado: {
      marginTop: 16,
    },

    input: {
      borderWidth: 1,
      borderColor: '#CCCCCC',
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 11,
      fontSize: 16,
      backgroundColor: '#FFFFFF',
    },

    sexoBoton: {
      flex: 1,
      borderWidth: 1,
      borderColor: '#CCCCCC',
      borderRadius: 8,
      paddingVertical: 12,
      alignItems: 'center',
      backgroundColor: '#FFFFFF',
    },

    sexoBotonSeleccionado: {
      borderColor: '#1976D2',
      backgroundColor: '#EAF4FF',
    },

    sexoTexto: {
      fontSize: 14,
      fontWeight: '600',
    },

    revisarBoton: {
      backgroundColor: '#1976D2',
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: 24,
    },

    revisarBotonTexto: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '700',
    },

    resultado: {
      backgroundColor: '#FFFFFF',
      borderRadius: 12,
      padding: 18,
      marginTop: 20,
    },

    resultadoTitulo: {
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 10,
    },

    pesoResultado: {
      fontSize: 28,
      fontWeight: '700',
      marginBottom: 10,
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
      marginTop: 4,
      lineHeight: 18,
    },

    volverBoton: {
      paddingVertical: 16,
      alignItems: 'center',
      marginTop: 16,
    },

    volverTexto: {
      fontSize: 15,
      color: '#1976D2',
      fontWeight: '600',
    },
  });