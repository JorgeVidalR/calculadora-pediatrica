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

import AccesosRapidosReanimacion
  from '@/components/AccesosRapidosReanimacion';

import type {
  OrigenPeso,
} from '../domain/patient/weightOrigin';

import {
  RCP_ALTA_CALIDAD_2025,
} from '@/domain/reanimation/highQualityCpr';

import {
  GUIA_REANIMACION_AHA_2025,
} from '@/domain/reanimation/resuscitationGuidance';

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
      fuentePeso?: string | string[];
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
  // FUENTE DEL PESO ESTIMADO
  // ==================================================

  const fuentePeso =
    Array.isArray(
      parametros.fuentePeso
    )
      ? parametros.fuentePeso[0]
      : parametros.fuentePeso;

  // ==================================================
  // MÓDULOS VISITADOS
  // ==================================================

  const [
    moduloEquipamientoVisitado,
    setModuloEquipamientoVisitado,
  ] =
    useState(false);

  const [
    moduloMedicamentosVisitado,
    setModuloMedicamentosVisitado,
  ] =
    useState(false);

  const [
    moduloInfusionesVisitado,
    setModuloInfusionesVisitado,
  ] =
    useState(false);


  const [
    detallesRcpAbiertos,
    setDetallesRcpAbiertos,
  ] =
    useState(false);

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
            Reanimación pediátrica
          </Text>

          <Text
            style={
              styles.subtitulo
            }
          >
            Información prioritaria calculada según el peso del paciente.
          </Text>
        </View>

        {/* ======================================== */}
        {/* PESO DEL PACIENTE */}
        {/* ======================================== */}

        <View
          style={
            styles.pesoContainer
          }
        >

          <View
            style={
              styles.pesoCabecera
            }
          >
            <Text
              style={
                styles.pesoLabel
              }
            >
              PESO DEL PACIENTE
            </Text>

            <View
              style={[
                styles.estadoPesoBadge,
                pesoEsEstimado
                  ? styles.estadoPesoEstimado
                  : styles.estadoPesoMedido,
              ]}
            >
              <Text
                style={[
                  styles.estadoPesoTexto,
                  pesoEsEstimado
                    ? styles.estadoPesoTextoEstimado
                    : styles.estadoPesoTextoMedido,
                ]}
              >
                {
                  pesoEsEstimado
                    ? 'ESTIMADO'
                    : 'MEDIDO'
                }
              </Text>
            </View>
          </View>

          <View
            style={
              styles.pesoPrincipalFila
            }
          >
            <Text
              style={
                styles.peso
              }
            >
              {peso}
            </Text>

            <Text
              style={
                styles.pesoUnidad
              }
            >
              kg
            </Text>
          </View>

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
                Referencia estimada para los cálculos.
              </Text>

              {
                fuentePeso &&
                (
                  <Text
                    style={
                      styles.fuentePesoTexto
                    }
                  >
                    Fuente: {fuentePeso}
                  </Text>
                )
              }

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
                Valor sobre el rango pediátrico
                habitual definido por la aplicación.
              </Text>

              <Text
                style={
                  styles.advertenciaPesoAltoDetalle
                }
              >
                Los cálculos continúan disponibles.
              </Text>

            </View>
          )}

        </View>

        {/* ======================================== */}
        {/* ACCESOS RÁPIDOS */}
        {/* ======================================== */}

        <AccesosRapidosReanimacion
          peso={
            peso
          }
          origenPeso={
            origenPeso
          }
          alergias={
            alergias
          }
          moduloActivo="reanimacion"
          fuentePeso={
            fuentePeso
          }
          cambiarPesoConBack
          onAbrirEquipamiento={() =>
            setModuloEquipamientoVisitado(
              true
            )
          }
          onAbrirMedicamentos={() =>
            setModuloMedicamentosVisitado(
              true
            )
          }
          onAbrirInfusiones={() =>
            setModuloInfusionesVisitado(
              true
            )
          }
          moduloEquipamientoVisitado={
            moduloEquipamientoVisitado
          }
          moduloMedicamentosVisitado={
            moduloMedicamentosVisitado
          }
          moduloInfusionesVisitado={
            moduloInfusionesVisitado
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
              Alergias registradas:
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
              Se alertará ante coincidencias directas.
            </Text>

          </View>
        )}

        {/* ======================================== */}
        {/* INFORMACIÓN PRIORITARIA */}
        {/* ======================================== */}

        <View
          style={
            styles.seccionCabecera
          }
        >
          <View
            style={
              styles.seccionIndicador
            }
          />

          <View>
            <Text
              style={
                styles.seccionTitulo
              }
            >
              Información prioritaria
            </Text>

            <Text
              style={
                styles.seccionDescripcion
              }
            >
              Dosis, energía y equipamiento de consulta rápida.
            </Text>
          </View>
        </View>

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
                styles.etiquetaCritica
              }
            >
              MEDICAMENTO PRIORITARIO
            </Text>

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

            <View
              style={
                styles.guiaClinica
              }
            >

              <Text
                style={
                  styles.guiaClinicaTitulo
                }
              >
                Secuencia durante reanimación
              </Text>

              <Text
                style={
                  styles.guiaClinicaTexto
                }
              >
                Repetir cada{' '}
                {
                  GUIA_REANIMACION_AHA_2025
                    .adrenalinaIvIo
                    .intervaloMinutosMinimo
                }
                –
                {
                  GUIA_REANIMACION_AHA_2025
                    .adrenalinaIvIo
                    .intervaloMinutosMaximo
                } minutos.
              </Text>

              <Text
                style={
                  styles.guiaClinicaTexto
                }
              >
                Dosis máxima:{' '}
                {
                  GUIA_REANIMACION_AHA_2025
                    .adrenalinaIvIo
                    .dosisMaximaMg
                } mg por administración.
              </Text>

              <Text
                style={
                  styles.guiaClinicaSubtitulo
                }
              >
                Ritmo no desfibrilable
              </Text>

              <Text
                style={
                  styles.guiaClinicaTexto
                }
              >
                {
                  GUIA_REANIMACION_AHA_2025
                    .adrenalinaIvIo
                    .ritmoNoDesfibrilable
                }
              </Text>

              <Text
                style={
                  styles.guiaClinicaSubtitulo
                }
              >
                Ritmo desfibrilable
              </Text>

              <Text
                style={
                  styles.guiaClinicaTexto
                }
              >
                {
                  GUIA_REANIMACION_AHA_2025
                    .adrenalinaIvIo
                    .ritmoDesfibrilable
                }
              </Text>

            </View>

            <Text
              style={
                styles.fuenteClinica
              }
            >
              Fuente: AHA / AAP 2025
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
        {/* 3. RCP DE ALTA CALIDAD */}
        {/* ======================================== */}

        <View
          style={[
            styles.tarjeta,
            styles.tarjetaRcp,
          ]}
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
              RCP de alta calidad
            </Text>

            <View
              style={
                styles.rcpFuenteBadge
              }
            >
              <Text
                style={
                  styles.rcpFuenteBadgeTexto
                }
              >
                AHA / AAP 2025
              </Text>
            </View>

            <View
              style={
                styles.rcpBloquePrincipal
              }
            >

              <Text
                style={
                  styles.rcpDatoDestacado
                }
              >
                {
                  RCP_ALTA_CALIDAD_2025
                    .frecuenciaCompresiones
                    .minimoPorMinuto
                }
                {'–'}
                {
                  RCP_ALTA_CALIDAD_2025
                    .frecuenciaCompresiones
                    .maximoPorMinuto
                } compresiones/min
              </Text>

              <Text
                style={
                  styles.rcpResumenEtiqueta
                }
              >
                PROFUNDIDAD
              </Text>

              <Text
                style={
                  styles.rcpResumenTexto
                }
              >
                Lactante: ~{
                  RCP_ALTA_CALIDAD_2025
                    .profundidad
                    .lactanteAproximadoCm
                } cm · Niño: ~{
                  RCP_ALTA_CALIDAD_2025
                    .profundidad
                    .ninoAproximadoCm
                } cm
              </Text>

              <Text
                style={[
                  styles.rcpResumenEtiqueta,
                  styles.rcpResumenSeparado,
                ]}
              >
                SIN VÍA AÉREA AVANZADA
              </Text>

              <Text
                style={
                  styles.rcpResumenTexto
                }
              >
                1 reanimador:{' '}
                {
                  RCP_ALTA_CALIDAD_2025
                    .sinViaAereaAvanzada
                    .unReanimador
                }
              </Text>

              <Text
                style={
                  styles.rcpResumenTexto
                }
              >
                2 reanimadores, prepubertad:{' '}
                {
                  RCP_ALTA_CALIDAD_2025
                    .sinViaAereaAvanzada
                    .dosReanimadoresPrepubertad
                }
              </Text>

            </View>

            <Pressable
              style={
                styles.rcpBotonDetalles
              }
              onPress={() =>
                setDetallesRcpAbiertos(
                  actual =>
                    !actual
                )
              }
            >

              <Text
                style={
                  styles.rcpBotonDetallesTexto
                }
              >
                {
                  detallesRcpAbiertos
                    ? 'OCULTAR DETALLES DE RCP'
                    : 'VER DETALLES DE RCP'
                }
              </Text>

            </Pressable>

            {
              detallesRcpAbiertos &&
              (
                <View
                  style={
                    styles.rcpDetallesExpandibles
                  }
                >

                  <View
                    style={
                      styles.rcpBloque
                    }
                  >

                    <Text
                      style={
                        styles.rcpSubtitulo
                      }
                    >
                      Calidad de las compresiones
                    </Text>

                    <Text
                      style={
                        styles.rcpDetalle
                      }
                    >
                      • {
                        RCP_ALTA_CALIDAD_2025
                          .retrocesoToracico
                      }
                    </Text>

                    <Text
                      style={
                        styles.rcpDetalle
                      }
                    >
                      • {
                        RCP_ALTA_CALIDAD_2025
                          .interrupciones
                      }
                    </Text>

                    <Text
                      style={
                        styles.rcpDetalle
                      }
                    >
                      • {
                        RCP_ALTA_CALIDAD_2025
                          .cambioReanimador
                          .descripcion
                      }
                    </Text>

                  </View>

                  <View
                    style={
                      styles.rcpBloque
                    }
                  >

                    <Text
                      style={
                        styles.rcpSubtitulo
                      }
                    >
                      Sin vía aérea avanzada
                    </Text>

                    <Text
                      style={
                        styles.rcpDetalle
                      }
                    >
                      1 reanimador:{' '}
                      {
                        RCP_ALTA_CALIDAD_2025
                          .sinViaAereaAvanzada
                          .unReanimador
                      }
                    </Text>

                    <Text
                      style={
                        styles.rcpDetalle
                      }
                    >
                      2 reanimadores, prepubertad:{' '}
                      {
                        RCP_ALTA_CALIDAD_2025
                          .sinViaAereaAvanzada
                          .dosReanimadoresPrepubertad
                      }
                    </Text>

                    <Text
                      style={
                        styles.rcpDetalle
                      }
                    >
                      2 reanimadores, postpubertad:{' '}
                      {
                        RCP_ALTA_CALIDAD_2025
                          .sinViaAereaAvanzada
                          .dosReanimadoresPostpubertad
                      }
                    </Text>

                  </View>

                  <View
                    style={
                      styles.rcpBloque
                    }
                  >

                    <Text
                      style={
                        styles.rcpSubtitulo
                      }
                    >
                      Con vía aérea avanzada
                    </Text>

                    <Text
                      style={
                        styles.rcpDetalle
                      }
                    >
                      • {
                        RCP_ALTA_CALIDAD_2025
                          .conViaAereaAvanzada
                          .compresiones
                      }
                    </Text>

                    <Text
                      style={
                        styles.rcpDetalle
                      }
                    >
                      • {
                        RCP_ALTA_CALIDAD_2025
                          .conViaAereaAvanzada
                          .ventilacion
                      }
                    </Text>

                  </View>

                  <View
                    style={
                      styles.rcpAdvertencia
                    }
                  >

                    <Text
                      style={
                        styles.rcpAdvertenciaTexto
                      }
                    >
                      {
                        RCP_ALTA_CALIDAD_2025
                          .alcance
                      }
                    </Text>

                  </View>

                  <Text
                    style={
                      styles.rcpReferencia
                    }
                  >
                    Fuente:{' '}
                    {
                      RCP_ALTA_CALIDAD_2025
                        .referencia
                        .organizacion
                    }{' '}
                    —{' '}
                    {
                      RCP_ALTA_CALIDAD_2025
                        .referencia
                        .version
                    }
                  </Text>

                </View>
              )
            }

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
              Cardioversión sincronizada
            </Text>

            <Text
              style={
                styles.secuenciaEtiqueta
              }
            >
              ENERGÍA INICIAL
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

            <View
              style={
                styles.guiaClinica
              }
            >

              <Text
                style={
                  styles.guiaClinicaTitulo
                }
              >
                Si la cardioversión no es efectiva
              </Text>

              <Text
                style={
                  styles.guiaClinicaTextoDestacado
                }
              >
                Aumentar a{' '}
                {
                  GUIA_REANIMACION_AHA_2025
                    .cardioversionSincronizada
                    .energiaSiguienteJkg
                } J/kg.
              </Text>

              <Text
                style={
                  styles.guiaClinicaTexto
                }
              >
                {
                  GUIA_REANIMACION_AHA_2025
                    .cardioversionSincronizada
                    .sedacion
                }
              </Text>

            </View>

            <Text
              style={
                styles.fuenteClinica
              }
            >
              Fuente: AHA / AAP 2025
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
                styles.secuenciaEtiqueta
              }
            >
              1ª DESCARGA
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
                styles.secuenciaEtiqueta
              }
            >
              2ª DESCARGA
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

            <View
              style={
                styles.guiaClinica
              }
            >

              <Text
                style={
                  styles.guiaClinicaTitulo
                }
              >
                Descargas posteriores
              </Text>

              <Text
                style={
                  styles.guiaClinicaTextoDestacado
                }
              >
                ≥{' '}
                {
                  GUIA_REANIMACION_AHA_2025
                    .desfibrilacion
                    .descargasPosterioresMinJkg
                } J/kg
              </Text>

              <Text
                style={
                  styles.guiaClinicaTexto
                }
              >
                Máximo:{' '}
                {
                  GUIA_REANIMACION_AHA_2025
                    .desfibrilacion
                    .maximoJkg
                } J/kg o dosis máxima para adultos.
              </Text>

            </View>

            <Text
              style={
                styles.fuenteClinica
              }
            >
              Fuente: AHA / AAP 2025
            </Text>

          </View>

        </View>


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
        '#EEF2F6',
    },

    contenido: {
      paddingHorizontal: 18,
      paddingTop: 28,
      paddingBottom: 48,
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
      lineHeight: 17,
      color: '#DCEAF6',
      maxWidth: '92%',
    },

    // ==================================================
    // PESO
    // ==================================================

    pesoContainer: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 18,
      padding: 16,
      marginBottom: 14,
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
    },

    pesoCabecera: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },

    pesoLabel: {
      fontSize: 11,
      fontWeight: '800',
      color: '#667085',
      letterSpacing: 0.7,
    },

    estadoPesoBadge: {
      borderRadius: 20,
      paddingHorizontal: 9,
      paddingVertical: 4,
    },

    estadoPesoEstimado: {
      backgroundColor:
        '#FFF1C7',
    },

    estadoPesoMedido: {
      backgroundColor:
        '#DFF3E7',
    },

    estadoPesoTexto: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 0.5,
    },

    estadoPesoTextoEstimado: {
      color: '#7A5700',
    },

    estadoPesoTextoMedido: {
      color: '#1B6B3A',
    },

    pesoPrincipalFila: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      marginTop: 5,
    },

    peso: {
      fontSize: 42,
      lineHeight: 46,
      fontWeight: '800',
      color: '#17202A',
    },

    pesoUnidad: {
      fontSize: 18,
      fontWeight: '700',
      color: '#667085',
      marginLeft: 5,
      marginBottom: 5,
    },

    advertenciaPesoEstimado: {
      backgroundColor:
        '#FFF9E8',
      borderRadius: 10,
      paddingHorizontal: 11,
      paddingVertical: 9,
      marginTop: 11,
      borderLeftWidth: 4,
      borderLeftColor:
        '#D8A600',
    },

    advertenciaPesoEstimadoTitulo: {
      fontSize: 11,
      fontWeight: '800',
      color: '#6D5200',
    },

    advertenciaPesoEstimadoTexto: {
      fontSize: 11,
      lineHeight: 16,
      color: '#775D12',
      marginTop: 2,
    },

    fuentePesoTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#8B711F',
      marginTop: 2,
      fontWeight: '600',
    },

    advertenciaPesoAlto: {
      backgroundColor:
        '#FFF1F0',
      borderRadius: 10,
      paddingHorizontal: 11,
      paddingVertical: 9,
      marginTop: 9,
      borderLeftWidth: 4,
      borderLeftColor:
        '#B42318',
    },

    advertenciaPesoAltoTitulo: {
      fontSize: 11,
      fontWeight: '800',
      color: '#8F241C',
    },

    advertenciaPesoAltoTexto: {
      fontSize: 11,
      lineHeight: 16,
      color: '#8F241C',
      marginTop: 2,
    },

    advertenciaPesoAltoDetalle: {
      fontSize: 10,
      lineHeight: 15,
      color: '#8F241C',
      marginTop: 3,
      fontWeight: '600',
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
      marginBottom: 18,
    },

    alergiasTitulo: {
      fontSize: 14,
      fontWeight: '800',
      color: '#9A2C25',
    },

    alergiasDescripcion: {
      fontSize: 11,
      color: '#9A2C25',
      marginTop: 3,
      marginBottom: 5,
    },

    alergiaFila: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 2,
    },

    alergiaPunto: {
      fontSize: 14,
      color: '#9A2C25',
      marginRight: 5,
    },

    alergiaNombre: {
      fontSize: 13,
      fontWeight: '800',
      color: '#9A2C25',
    },

    alergiasNota: {
      fontSize: 10,
      lineHeight: 15,
      color: '#A14C45',
      marginTop: 7,
    },

    // ==================================================
    // CABECERA DE SECCIÓN
    // ==================================================

    seccionCabecera: {
      flexDirection: 'row',
      alignItems: 'stretch',
      marginTop: 4,
      marginBottom: 12,
      paddingHorizontal: 2,
    },

    seccionIndicador: {
      width: 4,
      borderRadius: 4,
      backgroundColor:
        '#1565C0',
      marginRight: 10,
    },

    seccionTitulo: {
      fontSize: 19,
      fontWeight: '800',
      color: '#17202A',
    },

    seccionDescripcion: {
      fontSize: 11,
      color: '#667085',
      marginTop: 2,
    },

    // ==================================================
    // TARJETAS CLÍNICAS
    // ==================================================

    tarjeta: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 16,
      padding: 14,
      marginBottom: 10,
      flexDirection: 'row',
      alignItems: 'flex-start',
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
      borderLeftWidth: 4,
      borderLeftColor:
        '#6A9BC4',
    },

    tarjetaTet: {
      borderLeftColor:
        '#D6A400',
      backgroundColor:
        '#FFFDF7',
    },

    tarjetaConAlergia: {
      borderWidth: 1,
      borderLeftWidth: 5,
      borderColor:
        '#EDC5C1',
      borderLeftColor:
        '#B42318',
      backgroundColor:
        '#FFF9F8',
    },

    numero: {
      fontSize: 13,
      fontWeight: '800',
      color: '#FFFFFF',
      backgroundColor:
        '#1565C0',
      width: 28,
      height: 28,
      borderRadius: 14,
      textAlign: 'center',
      lineHeight: 28,
      marginRight: 11,
      overflow: 'hidden',
    },

    informacion: {
      flex: 1,
    },

    etiquetaCritica: {
      fontSize: 9,
      fontWeight: '800',
      color: '#1565C0',
      letterSpacing: 0.6,
      marginBottom: 2,
    },

    nombre: {
      fontSize: 17,
      fontWeight: '800',
      color: '#17202A',
    },

    dato: {
      marginTop: 5,
      fontSize: 20,
      fontWeight: '800',
      color: '#0F4C81',
    },

    detalle: {
      marginTop: 2,
      fontSize: 11,
      lineHeight: 16,
      color: '#667085',
    },

    pendiente: {
      marginTop: 4,
      fontSize: 12,
      color: '#7A8490',
    },

    // ==================================================
    // RCP
    // ==================================================

    tarjetaRcp: {
      borderLeftColor:
        '#1565C0',
      backgroundColor:
        '#FCFEFF',
    },

    rcpFuenteBadge: {
      alignSelf: 'flex-start',
      backgroundColor:
        '#E6F0FA',
      borderRadius: 20,
      paddingHorizontal: 8,
      paddingVertical: 4,
      marginTop: 6,
    },

    rcpFuenteBadgeTexto: {
      fontSize: 9,
      fontWeight: '800',
      color: '#1565C0',
    },

    rcpBloquePrincipal: {
      backgroundColor:
        '#EDF5FC',
      borderRadius: 10,
      padding: 10,
      marginTop: 9,
      borderLeftWidth: 3,
      borderLeftColor:
        '#1565C0',
    },

    rcpDatoDestacado: {
      fontSize: 21,
      fontWeight: '800',
      color: '#0F4C81',
      marginBottom: 3,
    },

    rcpBloque: {
      marginTop: 10,
      paddingTop: 9,
      borderTopWidth: 1,
      borderTopColor:
        '#E7EBEF',
    },


    rcpResumenEtiqueta: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 0.5,
      color: '#667085',
      marginTop: 5,
    },

    rcpResumenSeparado: {
      marginTop: 9,
    },

    rcpResumenTexto: {
      fontSize: 11,
      lineHeight: 16,
      fontWeight: '700',
      color: '#344054',
      marginTop: 2,
    },

    rcpBotonDetalles: {
      marginTop: 9,
      borderWidth: 1,
      borderColor:
        '#BFD3E5',
      backgroundColor:
        '#F4F9FE',
      borderRadius: 9,
      paddingVertical: 9,
      paddingHorizontal: 10,
      alignItems: 'center',
    },

    rcpBotonDetallesTexto: {
      fontSize: 9,
      fontWeight: '800',
      color: '#0F4C81',
      letterSpacing: 0.2,
    },

    rcpDetallesExpandibles: {
      marginTop: 2,
    },

    rcpSubtitulo: {
      fontSize: 12,
      fontWeight: '800',
      color: '#344054',
      marginBottom: 3,
    },

    rcpDetalle: {
      fontSize: 11,
      lineHeight: 16,
      color: '#59636E',
      marginTop: 2,
    },

    rcpAdvertencia: {
      backgroundColor:
        '#FFF8E7',
      borderRadius: 8,
      padding: 8,
      marginTop: 10,
      borderLeftWidth: 3,
      borderLeftColor:
        '#D8A600',
    },

    rcpAdvertenciaTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#7A5700',
      fontWeight: '600',
    },

    rcpReferencia: {
      fontSize: 9,
      lineHeight: 14,
      color: '#8A939D',
      marginTop: 8,
    },

    // ==================================================
    // GUÍA CLÍNICA
    // ==================================================

    guiaClinica: {
      backgroundColor:
        '#F3F8FC',
      borderRadius: 10,
      padding: 9,
      marginTop: 10,
      borderLeftWidth: 3,
      borderLeftColor:
        '#7AA7CF',
    },

    guiaClinicaTitulo: {
      fontSize: 12,
      fontWeight: '800',
      color: '#0F4C81',
      marginBottom: 2,
    },

    guiaClinicaSubtitulo: {
      fontSize: 10,
      fontWeight: '800',
      color: '#1565C0',
      marginTop: 7,
    },

    guiaClinicaTexto: {
      fontSize: 11,
      lineHeight: 16,
      color: '#4B5563',
      marginTop: 2,
    },

    guiaClinicaTextoDestacado: {
      fontSize: 17,
      lineHeight: 20,
      fontWeight: '800',
      color: '#0F4C81',
      marginTop: 2,
    },

    fuenteClinica: {
      fontSize: 9,
      lineHeight: 14,
      color: '#8A939D',
      marginTop: 7,
    },

    secuenciaEtiqueta: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 0.6,
      color: '#667085',
      marginTop: 9,
    },

    // ==================================================
    // ALERTAS
    // ==================================================

    alertaAlergia: {
      backgroundColor:
        '#FFF1F0',
      borderRadius: 9,
      borderLeftWidth: 3,
      borderLeftColor:
        '#B42318',
      padding: 9,
      marginTop: 7,
      marginBottom: 3,
    },

    alertaAlergiaTitulo: {
      fontSize: 11,
      fontWeight: '800',
      color: '#9A2C25',
    },

    alertaAlergiaTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#9A2C25',
      marginTop: 2,
    },

    // ==================================================
    // VÍAS
    // ==================================================

    viaPrincipal: {
      alignSelf: 'flex-start',
      backgroundColor:
        '#E6F0FA',
      borderRadius: 20,
      paddingHorizontal: 8,
      paddingVertical: 4,
      marginTop: 5,
      marginBottom: 1,
    },

    viaPrincipalTexto: {
      fontSize: 9,
      fontWeight: '800',
      color: '#1565C0',
    },

    viaTet: {
      alignSelf: 'flex-start',
      backgroundColor:
        '#FFF1C7',
      borderRadius: 20,
      paddingHorizontal: 8,
      paddingVertical: 4,
      marginTop: 5,
      marginBottom: 1,
    },

    viaTetTexto: {
      fontSize: 9,
      fontWeight: '800',
      color: '#7A5700',
    },

    advertenciaTet: {
      backgroundColor:
        '#FFF8E7',
      borderRadius: 8,
      padding: 8,
      marginTop: 8,
      borderLeftWidth: 3,
      borderLeftColor:
        '#D8A600',
    },

    advertenciaTetTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#7A5700',
      fontWeight: '700',
    },

    // ==================================================
    // ACCESOS RÁPIDOS (compatibilidad)
    // ==================================================

    accesosRapidosContainer: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 16,
      padding: 13,
      marginBottom: 16,
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
    },

    accesosRapidosEncabezado: {
      marginBottom: 9,
    },

    accesosRapidosTitulo: {
      fontSize: 16,
      fontWeight: '800',
      color: '#17202A',
    },

    accesosRapidosDescripcion: {
      fontSize: 10,
      color: '#667085',
      marginTop: 2,
    },

    accesosRapidosGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },

    botonAccesoRapido: {
      width: '48.5%',
      minHeight: 44,
      borderWidth: 1,
      borderColor:
        '#C8D6E5',
      borderRadius: 10,
      paddingHorizontal: 8,
      paddingVertical: 8,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor:
        '#FFFFFF',
    },

    botonAccesoRapidoPrincipal: {
      backgroundColor:
        '#0F4C81',
      borderColor:
        '#0F4C81',
    },

    textoAccesoRapido: {
      color: '#344054',
      textAlign: 'center',
      fontWeight: '700',
      fontSize: 10,
    },

    textoAccesoRapidoPrincipal: {
      color: '#FFFFFF',
      textAlign: 'center',
      fontWeight: '800',
      fontSize: 10,
    },

    // ==================================================
    // BOTONES
    // ==================================================


    botonVolver: {
      marginTop: 10,
      borderWidth: 1,
      borderColor:
        '#C8D6E5',
      borderRadius: 12,
      paddingVertical: 13,
    },

    textoVolver: {
      color: '#344054',
      textAlign: 'center',
      fontWeight: '700',
      fontSize: 13,
    },
  });
