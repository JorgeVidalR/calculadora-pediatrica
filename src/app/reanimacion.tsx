import {
  router,
  useLocalSearchParams,
} from 'expo-router';

import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  calcularDesfibrilacion,
} from '@/domain/resuscitation/energy';

import {
  calcularCardioversion,
} from '@/domain/resuscitation/cardioversion';

import {
  calcularAdrenalina,
} from '../domain/medications/adrenaline';

import {
  calcularAdrenalinaTet,
} from '../domain/medications/adrenalineTet';

import {
  obtenerEquipamiento,
} from '@/domain/equipment/equipment';

import {
  obtenerPesoDesdeParametro,
} from '@/domain/patient/routeWeight';

import {
  deserializarAlergias,
  medicamentoTieneAlergia,
  serializarAlergias,
} from '@/domain/patient/allergies';

import PesoInvalidoScreen
  from '@/components/PesoInvalidoScreen';

import type {
  OrigenPeso,
} from '../domain/patient/weightOrigin';

// ==================================================
// PANTALLA
// ==================================================

export default function ReanimacionScreen() {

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

  const alergiasSerializadas =
    serializarAlergias(
      alergias
    );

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
  // ESTADOS DEL PESO
  // ==================================================

  const pesoEsEstimado =
    origenPeso ===
    'estimado';

  const pesoSobreRangoHabitual =
    peso > 30;

  // ==================================================
  // ALERGIA A ADRENALINA
  // ==================================================

  const alergiaAdrenalina =
    medicamentoTieneAlergia(
      'Adrenalina',
      alergias
    );

  // ==================================================
  // CÁLCULOS
  // ==================================================

  const adrenalina =
    calcularAdrenalina(
      peso
    );

  const adrenalinaTet =
    calcularAdrenalinaTet(
      peso
    );

  const cardioversion =
    calcularCardioversion(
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
        {/* PESO DEL PACIENTE */}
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
          {/* PESO ESTIMADO */}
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
                Los cálculos utilizan un
                peso de referencia
                estimado y no un peso
                medido directamente al
                paciente.
              </Text>

            </View>
          )}

          {/* -------------------------------------- */}
          {/* PESO SOBRE 30 KG */}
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
                El peso supera el rango
                pediátrico habitual de
                hasta 30 kg definido
                actualmente en la
                aplicación.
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
              Alergias registradas para
              esta consulta:
            </Text>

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
                    styles.alergiaFila
                  }
                >

                  <Text
                    style={
                      styles.alergiaPunto
                    }
                  >
                    •
                  </Text>

                  <Text
                    style={
                      styles.alergiaNombre
                    }
                  >
                    {alergia}
                  </Text>

                </View>
              )
            )}

            <Text
              style={
                styles.alergiasNota
              }
            >
              Se mostrarán advertencias
              únicamente cuando exista
              una coincidencia directa
              con el nombre de un
              medicamento.
            </Text>

          </View>
        )}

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
        {/* 1. ADRENALINA IV / IO */}
        {/* ======================================== */}

        <View
          style={[
            styles.tarjeta,
            alergiaAdrenalina &&
              styles.tarjetaConAlergia,
          ]}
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
              Adrenalina IV / IO
            </Text>

            <View
              style={
                styles.viaPrincipal
              }
            >
              <Text
                style={
                  styles.viaPrincipalTexto
                }
              >
                VÍA IV / IO
              </Text>
            </View>

            {/* ------------------------------------ */}
            {/* ALERTA DE ALERGIA */}
            {/* ------------------------------------ */}

            {alergiaAdrenalina && (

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
                  registrada una alergia
                  declarada a Adrenalina.
                </Text>

              </View>
            )}

            <Text
              style={
                styles.dato
              }
            >
              Dosis:{' '}
              {
                formatearNumero(
                  adrenalina.dosisTotalMg,
                  3
                )
              }{' '}
              mg
            </Text>

            <Text
              style={
                styles.dato
              }
            >
              Volumen:{' '}
              {
                formatearNumero(
                  adrenalina.volumenMl,
                  2
                )
              }{' '}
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
        {/* 2. ADRENALINA POR TET */}
        {/* ======================================== */}

        <View
          style={[
            styles.tarjeta,
            styles.tarjetaTet,
            alergiaAdrenalina &&
              styles.tarjetaConAlergia,
          ]}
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
              Adrenalina por TET
            </Text>

            <View
              style={
                styles.viaTet
              }
            >
              <Text
                style={
                  styles.viaTetTexto
                }
              >
                VÍA TET
              </Text>
            </View>

            {/* ------------------------------------ */}
            {/* ALERTA DE ALERGIA */}
            {/* ------------------------------------ */}

            {alergiaAdrenalina && (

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
                  registrada una alergia
                  declarada a Adrenalina.
                </Text>

              </View>
            )}

            <Text
              style={
                styles.dato
              }
            >
              Dosis:{' '}
              {
                formatearNumero(
                  adrenalinaTet.dosisTotalMg,
                  3
                )
              }{' '}
              mg
            </Text>

            <Text
              style={
                styles.dato
              }
            >
              Volumen:{' '}
              {
                formatearNumero(
                  adrenalinaTet.volumenMl,
                  2
                )
              }{' '}
              ml
            </Text>

            <Text
              style={
                styles.detalle
              }
            >
              {
                adrenalinaTet.dosisPorKgMg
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
                adrenalinaTet.concentracionMgMl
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
                adrenalinaTet.preparacion
              }
            </Text>

            <View
              style={
                styles.advertenciaTet
              }
            >

              <Text
                style={
                  styles.advertenciaTetTexto
                }
              >
                ⚠ No confundir con la
                dosis de Adrenalina
                IV / IO.
              </Text>

            </View>

          </View>

        </View>

        {/* ======================================== */}
        {/* 3. MASAJE EXTERNO */}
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
        {/* 4. TUBO ENDOTRAQUEAL */}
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
        {/* 5. HOJA DE LARINGOSCOPIO */}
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
        {/* 6. CARDIOVERSIÓN */}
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
            6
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
              Cardioversión
            </Text>

            <Text
              style={
                styles.dato
              }
            >
              0,5 J/kg:{' '}
              {
                cardioversion.dosis05JouleKg
              }{' '}
              J
            </Text>

            <Text
              style={
                styles.dato
              }
            >
              1 J/kg:{' '}
              {
                cardioversion.dosis1JouleKg
              }{' '}
              J
            </Text>

            <Text
              style={
                styles.detalle
              }
            >
              Valores calculados según
              peso y regla registrada en
              la Hoja de PARO.
            </Text>

          </View>

        </View>

        {/* ======================================== */}
        {/* 7. DESFIBRILACIÓN */}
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
            7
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
              peso y regla registrada en
              la Hoja de PARO.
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

                alergias:
                  alergiasSerializadas,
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

                alergias:
                  alergiasSerializadas,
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
// FORMATEAR NÚMERO
// ==================================================

function formatearNumero(
  valor: number,
  decimales: number
): string {

  return Number(
    valor.toFixed(
      decimales
    )
  ).toString();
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
      paddingBottom: 40,
    },

    titulo: {
      fontSize: 28,
      fontWeight: '700',
      marginBottom: 24,
    },

    // ==================================================
    // PESO
    // ==================================================

    pesoContainer: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 14,
      padding: 20,
      marginBottom: 20,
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

    // ==================================================
    // ALERGIAS
    // ==================================================

    alergiasContainer: {
      backgroundColor:
        '#FDECEC',
      borderWidth: 1,
      borderColor:
        '#F5B7B1',
      borderRadius: 14,
      padding: 18,
      marginBottom: 28,
    },

    alergiasTitulo: {
      fontSize: 18,
      fontWeight: '700',
      color: '#842029',
    },

    alergiasDescripcion: {
      fontSize: 14,
      color: '#842029',
      marginTop: 5,
      marginBottom: 8,
    },

    alergiaFila: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
    },

    alergiaPunto: {
      fontSize: 18,
      color: '#842029',
      marginRight: 7,
    },

    alergiaNombre: {
      fontSize: 16,
      fontWeight: '700',
      color: '#842029',
    },

    alergiasNota: {
      fontSize: 12,
      lineHeight: 17,
      color: '#842029',
      marginTop: 12,
    },

    // ==================================================
    // INFORMACIÓN
    // ==================================================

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
      alignItems: 'flex-start',
    },

    tarjetaTet: {
      borderWidth: 1,
      borderColor:
        '#E0A800',
    },

    tarjetaConAlergia: {
      borderWidth: 2,
      borderColor:
        '#B00020',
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
      fontWeight: '700',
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

    // ==================================================
    // ALERTA ALERGIA
    // ==================================================

    alertaAlergia: {
      backgroundColor:
        '#FDECEC',
      borderRadius: 10,
      borderWidth: 1,
      borderColor:
        '#F5B7B1',
      padding: 12,
      marginTop: 10,
      marginBottom: 5,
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

    // ==================================================
    // VÍA IV / IO
    // ==================================================

    viaPrincipal: {
      alignSelf: 'flex-start',
      backgroundColor:
        '#E8F1FB',
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 5,
      marginTop: 8,
      marginBottom: 3,
    },

    viaPrincipalTexto: {
      fontSize: 12,
      fontWeight: '700',
      color: '#1565C0',
    },

    // ==================================================
    // VÍA TET
    // ==================================================

    viaTet: {
      alignSelf: 'flex-start',
      backgroundColor:
        '#FFF3CD',
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 5,
      marginTop: 8,
      marginBottom: 3,
    },

    viaTetTexto: {
      fontSize: 12,
      fontWeight: '700',
      color: '#664D03',
    },

    advertenciaTet: {
      backgroundColor:
        '#FFF3CD',
      borderRadius: 8,
      padding: 10,
      marginTop: 12,
    },

    advertenciaTetTexto: {
      fontSize: 13,
      lineHeight: 18,
      color: '#664D03',
      fontWeight: '600',
    },

    // ==================================================
    // BOTONES
    // ==================================================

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