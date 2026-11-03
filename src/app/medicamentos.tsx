import {
  router,
  useLocalSearchParams,
} from 'expo-router';

import {
  useState,
} from 'react';

import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  calcularMedicamentos,
} from '../domain/medications/medicationRules';

import {
  deserializarAlergias,
  medicamentoTieneAlergia,
} from '@/domain/patient/allergies';

import PesoPacienteBanner
  from '@/components/PesoPacienteBanner';

import PesoInvalidoScreen
  from '@/components/PesoInvalidoScreen';

import {
  obtenerPesoDesdeParametro,
} from '@/domain/patient/routeWeight';

import type {
  OrigenPeso,
} from '@/domain/patient/weightOrigin';

// ==================================================
// PANTALLA
// ==================================================

export default function MedicamentosScreen() {

  // ==================================================
  // PARÁMETROS
  // ==================================================

  const parametros =
    useLocalSearchParams<{
      peso?: string | string[];
      origenPeso?: OrigenPeso;
      alergias?: string | string[];
    }>();

  // ==================================================
  // PESO
  // ==================================================

  const peso =
    obtenerPesoDesdeParametro(
      parametros.peso
    );

  // ==================================================
  // ORIGEN DEL PESO
  // ==================================================

  const origenPeso:
    OrigenPeso =
      parametros.origenPeso ??
      'medido';

  // ==================================================
  // ALERGIAS
  // ==================================================

  const alergias =
    deserializarAlergias(
      parametros.alergias
    );

  // ==================================================
  // BUSCADOR
  // ==================================================

  const [
    busqueda,
    setBusqueda,
  ] =
    useState('');

  // ==================================================
  // PROTECCIÓN ANTE PESO INVÁLIDO
  // ==================================================

  if (
    peso === null
  ) {
    return (
      <PesoInvalidoScreen />
    );
  }

  // ==================================================
  // CALCULAR MEDICAMENTOS
  // ==================================================

  // Solo se ejecuta después de comprobar
  // que el peso es válido.

  const medicamentos =
    calcularMedicamentos(
      peso
    );

  // ==================================================
  // FILTRAR MEDICAMENTOS
  // ==================================================

  const medicamentosFiltrados =
    medicamentos.filter(
      (
        medicamento
      ) =>
        medicamento.nombre
          .toLowerCase()
          .includes(
            busqueda.toLowerCase()
          )
    );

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
          Medicamentos
        </Text>

        {/* ======================================== */}
        {/* PESO DEL PACIENTE */}
        {/* ======================================== */}

        <PesoPacienteBanner
          pesoKg={
            peso
          }
          origenPeso={
            origenPeso
          }
        />

        {/* ======================================== */}
        {/* ALERGIAS DECLARADAS */}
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
              La aplicación marcará los
              medicamentos cuyo nombre
              coincida directamente con
              una alergia registrada.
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

            <Text
              style={
                styles.alergiasNota
              }
            >
              Las dosis permanecen
              visibles. La aplicación no
              infiere alergias cruzadas
              ni recomienda medicamentos
              alternativos.
            </Text>

          </View>
        )}

        {/* ======================================== */}
        {/* BUSCADOR */}
        {/* ======================================== */}

        <TextInput
          style={
            styles.buscador
          }
          value={
            busqueda
          }
          onChangeText={
            setBusqueda
          }
          placeholder="Buscar medicamento..."
        />

        {/* ======================================== */}
        {/* MEDICAMENTOS */}
        {/* ======================================== */}

        {medicamentosFiltrados.map(
          (
            medicamento
          ) => {

            // --------------------------------------
            // COMPROBAR ALERGIA
            // --------------------------------------

            const tieneAlergia =
              medicamentoTieneAlergia(
                medicamento.nombre,
                alergias
              );

            return (

              <View
                key={
                  medicamento.nombre
                }
                style={[
                  styles.tarjeta,

                  tieneAlergia &&
                    styles.tarjetaConAlergia,
                ]}
              >

                {/* -------------------------------- */}
                {/* NOMBRE */}
                {/* -------------------------------- */}

                <Text
                  style={
                    styles.nombre
                  }
                >
                  {
                    medicamento.nombre
                  }
                </Text>

                {/* ================================= */}
                {/* ALERTA DE ALERGIA */}
                {/* ================================= */}

                {tieneAlergia && (

                  <View
                    style={
                      styles.alertaAlergia
                    }
                  >

                    <Text
                      style={
                        styles.alertaAlergiaTitulo
                      }
                    >
                      ⚠ ALERGIA REGISTRADA
                    </Text>

                    <Text
                      style={
                        styles.alertaAlergiaTexto
                      }
                    >
                      El paciente tiene
                      registrada una
                      alergia declarada a
                      este medicamento.
                    </Text>

                    <Text
                      style={
                        styles.alertaAlergiaDetalle
                      }
                    >
                      Verificar antes de
                      su administración.
                    </Text>

                  </View>
                )}

                {/* -------------------------------- */}
                {/* DOSIS TOTAL */}
                {/* -------------------------------- */}

                <Text
                  style={
                    styles.dosisPrincipal
                  }
                >
                  {
                    medicamento.dosisTotal.toFixed(
                      3
                    )
                  }{' '}
                  {
                    medicamento.unidad
                  }
                </Text>

                {/* -------------------------------- */}
                {/* DOSIS POR KG */}
                {/* -------------------------------- */}

                <Text
                  style={
                    styles.detalle
                  }
                >
                  Dosis:{' '}
                  {
                    medicamento.dosisPorKg
                  }{' '}
                  {
                    medicamento.unidad
                  }
                  /kg
                </Text>

                {/* -------------------------------- */}
                {/* PREPARACIÓN */}
                {/* -------------------------------- */}

                <Text
                  style={
                    styles.detalle
                  }
                >
                  Preparación:{' '}
                  {
                    medicamento.preparacion
                  }
                </Text>

                {/* -------------------------------- */}
                {/* CONCENTRACIÓN */}
                {/* -------------------------------- */}

                <Text
                  style={
                    styles.detalle
                  }
                >
                  Concentración registrada:{' '}
                  {
                    medicamento.concentracion
                  }{' '}
                  {
                    medicamento.unidad
                  }
                  /ml
                </Text>

                {/* -------------------------------- */}
                {/* VOLUMEN */}
                {/* -------------------------------- */}

                <Text
                  style={
                    styles.volumen
                  }
                >
                  Volumen:{' '}
                  {
                    medicamento.volumenMl.toFixed(
                      2
                    )
                  }{' '}
                  ml
                </Text>

                {/* -------------------------------- */}
                {/* ADVERTENCIA CLÍNICA */}
                {/* -------------------------------- */}

                {
                  medicamento
                    .requiereConfirmacionUnidad &&
                  (
                    <Text
                      style={
                        styles.advertenciaClinica
                      }
                    >
                      ⚠️ Unidad reproducida
                      exactamente desde la
                      Hoja de PARO.
                    </Text>
                  )
                }

                {/* -------------------------------- */}
                {/* OBSERVACIÓN */}
                {/* -------------------------------- */}

                {
                  medicamento.observacion &&
                  (
                    <Text
                      style={
                        styles.observacion
                      }
                    >
                      {
                        medicamento.observacion
                      }
                    </Text>
                  )
                }

              </View>
            );
          }
        )}

        {/* ======================================== */}
        {/* SIN RESULTADOS */}
        {/* ======================================== */}

        {
          medicamentosFiltrados.length ===
            0 &&
          busqueda.trim() !==
            '' &&
          (
            <View
              style={
                styles.sinResultados
              }
            >

              <Text
                style={
                  styles.sinResultadosTexto
                }
              >
                No se encontraron
                medicamentos con ese
                nombre.
              </Text>

            </View>
          )
        }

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
              styles.textoBoton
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

    // ==================================================
    // PANTALLA
    // ==================================================

    container: {
      flex: 1,
      backgroundColor:
        '#F5F7FA',
    },

    contenido: {
      padding: 24,
      paddingTop: 60,
      paddingBottom: 40,
    },

    // ==================================================
    // TÍTULO
    // ==================================================

    titulo: {
      fontSize: 28,
      fontWeight: '700',
      marginBottom: 24,
    },

    // ==================================================
    // ALERGIAS
    // ==================================================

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
      fontSize: 17,
      fontWeight: '700',
      color: '#842029',
    },

    alergiasDescripcion: {
      fontSize: 13,
      lineHeight: 19,
      color: '#842029',
      marginTop: 5,
      marginBottom: 7,
    },

    alergiaNombre: {
      fontSize: 15,
      fontWeight: '700',
      color: '#842029',
      marginTop: 3,
    },

    alergiasNota: {
      fontSize: 12,
      lineHeight: 17,
      color: '#842029',
      marginTop: 10,
    },

    // ==================================================
    // BUSCADOR
    // ==================================================

    buscador: {
      backgroundColor:
        '#FFFFFF',
      borderWidth: 1,
      borderColor:
        '#B8C0CC',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 13,
      fontSize: 16,
      marginBottom: 20,
    },

    // ==================================================
    // TARJETA
    // ==================================================

    tarjeta: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 12,
      padding: 18,
      marginBottom: 14,
    },

    tarjetaConAlergia: {
      borderWidth: 2,
      borderColor:
        '#B00020',
    },

    nombre: {
      fontSize: 20,
      fontWeight: '700',
    },

    dosisPrincipal: {
      fontSize: 24,
      fontWeight: '700',
      marginTop: 8,
    },

    detalle: {
      fontSize: 15,
      marginTop: 5,
      color: '#555555',
    },

    volumen: {
      fontSize: 18,
      fontWeight: '600',
      marginTop: 8,
    },

    // ==================================================
    // ALERTA DE ALERGIA
    // ==================================================

    alertaAlergia: {
      backgroundColor:
        '#FDECEC',
      borderWidth: 1,
      borderColor:
        '#F5B7B1',
      borderRadius: 10,
      padding: 12,
      marginTop: 10,
      marginBottom: 6,
    },

    alertaAlergiaTitulo: {
      fontSize: 14,
      fontWeight: '700',
      color: '#842029',
    },

    alertaAlergiaTexto: {
      fontSize: 13,
      lineHeight: 18,
      color: '#842029',
      marginTop: 4,
    },

    alertaAlergiaDetalle: {
      fontSize: 12,
      lineHeight: 17,
      fontWeight: '700',
      color: '#842029',
      marginTop: 5,
    },

    // ==================================================
    // ADVERTENCIA CLÍNICA
    // ==================================================

    advertenciaClinica: {
      fontSize: 13,
      fontWeight: '600',
      marginTop: 8,
      color: '#8A6500',
    },

    // ==================================================
    // OBSERVACIÓN
    // ==================================================

    observacion: {
      fontSize: 13,
      color: '#666666',
      marginTop: 10,
    },

    // ==================================================
    // SIN RESULTADOS
    // ==================================================

    sinResultados: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 12,
      padding: 18,
      marginBottom: 14,
    },

    sinResultadosTexto: {
      fontSize: 15,
      color: '#666666',
    },

    // ==================================================
    // VOLVER
    // ==================================================

    botonVolver: {
      borderWidth: 1,
      borderColor:
        '#1565C0',
      borderRadius: 12,
      paddingVertical: 15,
      marginTop: 24,
    },

    textoBoton: {
      color: '#1565C0',
      textAlign: 'center',
      fontWeight: '700',
      fontSize: 16,
    },
  });