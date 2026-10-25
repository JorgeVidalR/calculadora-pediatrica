import {
  router,
  useLocalSearchParams,
} from 'expo-router';

import {
  calcularDesfibrilacion,
} from '@/domain/resuscitation/energy';

import {
  calcularAdrenalina,
} from '../domain/medications/adrenaline';

import {
  obtenerEquipamiento,
} from '@/domain/equipment/equipment';

import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type {
  OrigenPeso,
} from '../domain/patient/weightOrigin';

// ==================================================
// PANTALLA
// ==================================================

export default function ReanimacionScreen() {

  // ------------------------------------------------
  // PARÁMETROS
  // ------------------------------------------------

  const parametros =
    useLocalSearchParams<{
      peso: string;
      origenPeso?: OrigenPeso;
    }>();

  const peso =
    Number(
      parametros.peso
    );

  const origenPeso:
    OrigenPeso =
      parametros.origenPeso ??
      'medido';

  // ------------------------------------------------
  // ESTADOS DEL PESO
  // ------------------------------------------------

  const pesoEsEstimado =
    origenPeso ===
    'estimado';

  // Este valor NO bloquea el flujo.
  //
  // Solo muestra una advertencia cuando
  // se supera el rango habitual de 30 kg
  // definido actualmente en la aplicación.

  const pesoSobreRangoHabitual =
    peso > 30;

  // ------------------------------------------------
  // CÁLCULOS
  // ------------------------------------------------

  const adrenalina =
    calcularAdrenalina(
      peso
    );

  const desfibrilacion =
    calcularDesfibrilacion(
      peso
    );

  const equipamiento =
    obtenerEquipamiento(
      peso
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
      >

        {/* ======================================== */}
        {/* TÍTULO */}
        {/* ======================================== */}

        <Text
          style={
            styles.titulo
          }
        >
          Reanimación Pediátrica
        </Text>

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
              styles.pesoLabel
            }
          >
            Peso del paciente
          </Text>

          <Text
            style={
              styles.peso
            }
          >
            {peso} kg
          </Text>

          {/* -------------------------------------- */}
          {/* ADVERTENCIA: PESO ESTIMADO */}
          {/* -------------------------------------- */}

          {pesoEsEstimado && (
            <View
              style={
                styles.advertenciaPesoEstimado
              }
            >
              <Text
                style={
                  styles.advertenciaPesoEstimadoTitulo
                }
              >
                ⚠ PESO ESTIMADO
              </Text>

              <Text
                style={
                  styles.advertenciaPesoEstimadoTexto
                }
              >
                Los cálculos de esta
                pantalla utilizan un peso
                de referencia estimado y
                no un peso medido
                directamente al paciente.
              </Text>
            </View>
          )}

          {/* -------------------------------------- */}
          {/* ADVERTENCIA: PESO > 30 KG */}
          {/* -------------------------------------- */}

          {pesoSobreRangoHabitual && (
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
                El peso ingresado supera
                el rango pediátrico
                habitual de hasta 30 kg
                definido actualmente en
                la aplicación.
              </Text>

              <Text
                style={
                  styles.advertenciaPesoAltoDetalle
                }
              >
                El valor puede seguir
                utilizándose y los
                cálculos no serán
                bloqueados.
              </Text>
            </View>
          )}

        </View>

        {/* ======================================== */}
        {/* INFORMACIÓN PRIORITARIA */}
        {/* ======================================== */}

        <Text
          style={
            styles.seccionTitulo
          }
        >
          Información prioritaria
        </Text>

        {/* ======================================== */}
        {/* 1. ADRENALINA */}
        {/* ======================================== */}

        <View
          style={
            styles.tarjeta
          }
        >
          <Text
            style={
              styles.numero
            }
          >
            1
          </Text>

          <View
            style={
              styles.informacion
            }
          >
            <Text
              style={
                styles.nombre
              }
            >
              Adrenalina
            </Text>

            <Text
              style={
                styles.dato
              }
            >
              Dosis:{' '}
              {adrenalina.dosisTotalMg.toFixed(
                3
              )}{' '}
              mg
            </Text>

            <Text
              style={
                styles.dato
              }
            >
              Volumen:{' '}
              {adrenalina.volumenMl.toFixed(
                2
              )}{' '}
              ml
            </Text>

            <Text
              style={
                styles.detalle
              }
            >
              {
                adrenalina.dosisPorKgMg
              }{' '}
              mg/kg
            </Text>

            <Text
              style={
                styles.detalle
              }
            >
              Concentración:{' '}
              {
                adrenalina.concentracionMgMl
              }{' '}
              mg/ml
            </Text>

            <Text
              style={
                styles.detalle
              }
            >
              Preparación:{' '}
              {
                adrenalina.preparacion
              }
            </Text>
          </View>
        </View>

        {/* ======================================== */}
        {/* 2. MASAJE EXTERNO */}
        {/* ======================================== */}

        <View
          style={
            styles.tarjeta
          }
        >
          <Text
            style={
              styles.numero
            }
          >
            2
          </Text>

          <View
            style={
              styles.informacion
            }
          >
            <Text
              style={
                styles.nombre
              }
            >
              Masaje externo
            </Text>

            <Text
              style={
                styles.pendiente
              }
            >
              Información pendiente
            </Text>
          </View>
        </View>

        {/* ======================================== */}
        {/* 3. TUBO ENDOTRAQUEAL */}
        {/* ======================================== */}

        <View
          style={
            styles.tarjeta
          }
        >
          <Text
            style={
              styles.numero
            }
          >
            3
          </Text>

          <View
            style={
              styles.informacion
            }
          >
            <Text
              style={
                styles.nombre
              }
            >
              Tubo endotraqueal
            </Text>

            {equipamiento ? (
              <>
                <Text
                  style={
                    styles.dato
                  }
                >
                  TET:{' '}
                  {
                    equipamiento.tet
                  }
                </Text>

                <Text
                  style={
                    styles.detalle
                  }
                >
                  Referencia de tabla
                  para{' '}
                  {
                    equipamiento.pesoReferencia
                  }{' '}
                  kg
                </Text>
              </>
            ) : (
              <Text
                style={
                  styles.pendiente
                }
              >
                Sin información para
                este peso
              </Text>
            )}
          </View>
        </View>

        {/* ======================================== */}
        {/* 4. HOJA DE LARINGOSCOPIO */}
        {/* ======================================== */}

        <View
          style={
            styles.tarjeta
          }
        >
          <Text
            style={
              styles.numero
            }
          >
            4
          </Text>

          <View
            style={
              styles.informacion
            }
          >
            <Text
              style={
                styles.nombre
              }
            >
              Hoja de laringoscopio
            </Text>

            {equipamiento ? (
              <>
                <Text
                  style={
                    styles.dato
                  }
                >
                  Hoja:{' '}
                  {
                    equipamiento.hojaLaringoscopio
                  }
                </Text>

                <Text
                  style={
                    styles.detalle
                  }
                >
                  Referencia de tabla
                  para{' '}
                  {
                    equipamiento.pesoReferencia
                  }{' '}
                  kg
                </Text>
              </>
            ) : (
              <Text
                style={
                  styles.pendiente
                }
              >
                Sin información para
                este peso
              </Text>
            )}
          </View>
        </View>

        {/* ======================================== */}
        {/* 5. DESFIBRILACIÓN */}
        {/* ======================================== */}

        <View
          style={
            styles.tarjeta
          }
        >
          <Text
            style={
              styles.numero
            }
          >
            5
          </Text>

          <View
            style={
              styles.informacion
            }
          >
            <Text
              style={
                styles.nombre
              }
            >
              Desfibrilación
            </Text>

            <Text
              style={
                styles.dato
              }
            >
              2 J/kg:{' '}
              {
                desfibrilacion.dosis2JouleKg
              }{' '}
              J
            </Text>

            <Text
              style={
                styles.dato
              }
            >
              4 J/kg:{' '}
              {
                desfibrilacion.dosis4JouleKg
              }{' '}
              J
            </Text>

            <Text
              style={
                styles.detalle
              }
            >
              Valores calculados según
              peso
            </Text>
          </View>
        </View>

        {/* ======================================== */}
        {/* EQUIPAMIENTO */}
        {/* ======================================== */}

        <Pressable
          style={
            styles.botonEquipamiento
          }
          onPress={() =>
            router.push({
              pathname:
                '/equipamiento',

              params: {
                peso:
                  peso.toString(),

                origenPeso,
              },
            })
          }
        >
          <Text
            style={
              styles.textoEquipamiento
            }
          >
            VER EQUIPAMIENTO COMPLETO
          </Text>
        </Pressable>

        {/* ======================================== */}
        {/* MEDICAMENTOS */}
        {/* ======================================== */}

        <Pressable
          style={
            styles.botonMedicamentos
          }
          onPress={() =>
            router.push({
              pathname:
                '/medicamentos',

              params: {
                peso:
                  peso.toString(),

                origenPeso,
              },
            })
          }
        >
          <Text
            style={
              styles.textoMedicamentos
            }
          >
            VER MEDICAMENTOS
          </Text>
        </Pressable>

        {/* ======================================== */}
        {/* INFUSIONES */}
        {/* ======================================== */}

        <Pressable
          style={
            styles.botonInfusiones
          }
          onPress={() =>
            router.push({
              pathname:
                '/infusiones',

              params: {
                peso:
                  peso.toString(),

                origenPeso,
              },
            })
          }
        >
          <Text
            style={
              styles.textoInfusiones
            }
          >
            VER INFUSIONES CONTINUAS
          </Text>
        </Pressable>

        {/* ======================================== */}
        {/* CAMBIAR PESO */}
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
            CAMBIAR PESO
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
        '#F5F7FA',
    },

    contenido: {
      padding: 24,
      paddingTop: 60,
    },

    titulo: {
      fontSize: 28,
      fontWeight: '700',
      marginBottom: 24,
    },

    // ------------------------------------------------
    // PESO
    // ------------------------------------------------

    pesoContainer: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 14,
      padding: 20,
      marginBottom: 28,
    },

    pesoLabel: {
      fontSize: 15,
      color: '#666666',
    },

    peso: {
      fontSize: 32,
      fontWeight: '700',
      marginTop: 5,
    },

    // ------------------------------------------------
    // ADVERTENCIA PESO ESTIMADO
    // ------------------------------------------------

    advertenciaPesoEstimado: {
      backgroundColor:
        '#FFF3CD',
      borderRadius: 12,
      padding: 16,
      marginTop: 14,
      borderWidth: 1,
      borderColor:
        '#FFE69C',
    },

    advertenciaPesoEstimadoTitulo: {
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 5,
      color: '#664D03',
    },

    advertenciaPesoEstimadoTexto: {
      fontSize: 14,
      lineHeight: 20,
      color: '#664D03',
    },

    // ------------------------------------------------
    // ADVERTENCIA PESO > 30 KG
    // ------------------------------------------------

    advertenciaPesoAlto: {
      backgroundColor:
        '#FDECEC',
      borderRadius: 12,
      padding: 16,
      marginTop: 14,
      borderWidth: 1,
      borderColor:
        '#F5B7B1',
    },

    advertenciaPesoAltoTitulo: {
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 5,
      color: '#842029',
    },

    advertenciaPesoAltoTexto: {
      fontSize: 14,
      lineHeight: 20,
      color: '#842029',
    },

    advertenciaPesoAltoDetalle: {
      fontSize: 13,
      lineHeight: 19,
      color: '#842029',
      marginTop: 6,
    },

    // ------------------------------------------------
    // SECCIONES
    // ------------------------------------------------

    seccionTitulo: {
      fontSize: 20,
      fontWeight: '700',
      marginBottom: 16,
    },

    tarjeta: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      flexDirection: 'row',
      alignItems: 'center',
    },

    numero: {
      fontSize: 22,
      fontWeight: '700',
      marginRight: 16,
      width: 25,
    },

    informacion: {
      flex: 1,
    },

    nombre: {
      fontSize: 18,
      fontWeight: '600',
    },

    dato: {
      marginTop: 6,
      fontSize: 17,
      fontWeight: '600',
    },

    detalle: {
      marginTop: 3,
      fontSize: 14,
      color: '#666666',
    },

    pendiente: {
      marginTop: 4,
      fontSize: 14,
      color: '#777777',
    },

    // ------------------------------------------------
    // BOTÓN EQUIPAMIENTO
    // ------------------------------------------------

    botonEquipamiento: {
      marginTop: 24,
      backgroundColor:
        '#1565C0',
      borderRadius: 12,
      paddingVertical: 15,
    },

    textoEquipamiento: {
      color: '#FFFFFF',
      textAlign: 'center',
      fontWeight: '700',
      fontSize: 16,
    },

    // ------------------------------------------------
    // BOTÓN MEDICAMENTOS
    // ------------------------------------------------

    botonMedicamentos: {
      marginTop: 12,
      backgroundColor:
        '#FFFFFF',
      borderWidth: 1,
      borderColor:
        '#1565C0',
      borderRadius: 12,
      paddingVertical: 15,
    },

    textoMedicamentos: {
      color: '#1565C0',
      textAlign: 'center',
      fontWeight: '700',
      fontSize: 16,
    },

    // ------------------------------------------------
    // BOTÓN INFUSIONES
    // ------------------------------------------------

    botonInfusiones: {
      marginTop: 12,
      backgroundColor:
        '#FFFFFF',
      borderWidth: 1,
      borderColor:
        '#1565C0',
      borderRadius: 12,
      paddingVertical: 15,
    },

    textoInfusiones: {
      color: '#1565C0',
      textAlign: 'center',
      fontWeight: '700',
      fontSize: 16,
    },

    // ------------------------------------------------
    // CAMBIAR PESO
    // ------------------------------------------------

    botonVolver: {
      marginTop: 24,
      borderWidth: 1,
      borderColor:
        '#1565C0',
      borderRadius: 12,
      paddingVertical: 15,
    },

    textoVolver: {
      color: '#1565C0',
      textAlign: 'center',
      fontWeight: '700',
      fontSize: 16,
    },
  });