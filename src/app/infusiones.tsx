import {
  useLocalSearchParams,
} from 'expo-router';

import {
  useState,
} from 'react';

import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  calcularInfusiones,
} from '../domain/infusions/infusionRules';

import type {
  ResultadoInfusion,
} from '../domain/infusions/infusionRules';

import {
  deserializarAlergias,
} from '@/domain/patient/allergies';

import {
  medicamentoCoincideConAlergia,
} from '@/domain/patient/medicationAllergy';

import PesoPacienteBanner
  from '@/components/PesoPacienteBanner';

import PesoInvalidoScreen
  from '@/components/PesoInvalidoScreen';

import AccesosRapidosReanimacion
  from '@/components/AccesosRapidosReanimacion';

import {
  obtenerPesoDesdeParametro,
} from '@/domain/patient/routeWeight';

import type {
  OrigenPeso,
} from '@/domain/patient/weightOrigin';

// ==================================================
// PANTALLA
// ==================================================

export default function InfusionesScreen() {

  // ==================================================
  // PARÁMETROS
  // ==================================================

  const parametros =
    useLocalSearchParams<{
      peso?: string | string[];
      origenPeso?: OrigenPeso;
      alergias?: string | string[];
      fuentePeso?: string | string[];
      moduloEquipamiento?: string | string[];
      moduloMedicamentos?: string | string[];
      moduloInfusiones?: string | string[];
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

  const fuentePeso =
    Array.isArray(
      parametros.fuentePeso
    )
      ? parametros.fuentePeso[0]
      : parametros.fuentePeso;

  const moduloEquipamientoVisitado =
    (
      Array.isArray(
        parametros.moduloEquipamiento
      )
        ? parametros.moduloEquipamiento[0]
        : parametros.moduloEquipamiento
    ) ===
    '1';

  const moduloMedicamentosVisitado =
    (
      Array.isArray(
        parametros.moduloMedicamentos
      )
        ? parametros.moduloMedicamentos[0]
        : parametros.moduloMedicamentos
    ) ===
    '1';

  const moduloInfusionesVisitado =
    (
      Array.isArray(
        parametros.moduloInfusiones
      )
        ? parametros.moduloInfusiones[0]
        : parametros.moduloInfusiones
    ) ===
    '1';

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
  // CALCULAR INFUSIONES
  // ==================================================

  const infusiones =
    calcularInfusiones(
      peso
    );

  // ==================================================
  // FILTRAR INFUSIONES
  // ==================================================

  const infusionesFiltradas =
    infusiones.filter(
      (
        infusion
      ) =>
        infusion.nombre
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

      <KeyboardAvoidingView
        style={
          styles.keyboardAvoiding
        }
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : 'height'
        }
        keyboardVerticalOffset={
          0
        }
      >

      <ScrollView
        contentContainerStyle={
          styles.contenido
        }
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={
          Platform.OS === 'ios'
            ? 'interactive'
            : 'on-drag'
        }
        showsVerticalScrollIndicator={
          false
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
            Infusiones continuas
          </Text>

          <Text
            style={
              styles.subtitulo
            }
          >
            Preparaciones y velocidades calculadas según el peso del paciente.
          </Text>
        </View>

        {/* ======================================== */}
        {/* PESO */}
        {/* ======================================== */}

        <PesoPacienteBanner
          pesoKg={
            peso
          }
          origenPeso={
            origenPeso
          }
        />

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
          moduloActivo="infusiones"
          fuentePeso={
            fuentePeso
          }
          moduloEquipamientoVisitado={
            moduloEquipamientoVisitado ||
            false
          }
          moduloMedicamentosVisitado={
            moduloMedicamentosVisitado ||
            false
          }
          moduloInfusionesVisitado={
            moduloInfusionesVisitado ||
            true
          }
        />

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
              Se destacarán coincidencias directas con alergias registradas.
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
              No se infieren alergias cruzadas ni alternativas terapéuticas.
            </Text>

          </View>
        )}

        {/* ======================================== */}
        {/* BUSCADOR */}
        {/* ======================================== */}

        <View
          style={
            styles.buscadorEncabezado
          }
        >
          <Text
            style={
              styles.buscadorTitulo
            }
          >
            Buscar infusión
          </Text>

          <Text
            style={
              styles.buscadorDescripcion
            }
          >
            Filtra rápidamente la lista por nombre.
          </Text>
        </View>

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
          placeholder="Buscar infusión..."
        />

        {/* ======================================== */}
        {/* DESCRIPCIÓN */}
        {/* ======================================== */}

        <Text
          style={
            styles.descripcion
          }
        >
          Valores calculados según el peso y las reglas registradas en la Hoja de PARO.
        </Text>

        {/* ======================================== */}
        {/* INFUSIONES */}
        {/* ======================================== */}

        {infusionesFiltradas.map(
          (
            infusion
          ) => (

            <TarjetaInfusion
              key={
                infusion.nombre
              }
              infusion={
                infusion
              }
              alergias={
                alergias
              }
            />

          )
        )}

        {/* ======================================== */}
        {/* SIN RESULTADOS */}
        {/* ======================================== */}

        {
          infusionesFiltradas.length ===
            0 &&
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
                infusiones.
              </Text>

            </View>
          )
        }

        {/* ======================================== */}
        {/* VOLVER */}
        {/* ======================================== */}

        

      </ScrollView>

      </KeyboardAvoidingView>

    </SafeAreaView>
  );
}

// ==================================================
// TARJETA DE INFUSIÓN
// ==================================================

interface TarjetaInfusionProps {
  infusion:
    ResultadoInfusion;

  alergias:
    string[];
}

function TarjetaInfusion({
  infusion,
  alergias,
}: TarjetaInfusionProps) {

  // ==================================================
  // ESTADO
  // ==================================================

  const bloqueada =
    infusion.estado ===
    'bloqueada';

  const informativa =
    infusion.estado ===
    'informativa';

  // ==================================================
  // COMPROBAR ALERGIA
  // ==================================================

  const tieneAlergia =
    medicamentoCoincideConAlergia(
      infusion.nombre,
      alergias
    );

  // ==================================================
  // INTERFAZ
  // ==================================================

  return (
    <View
      style={[
        styles.tarjeta,

        tieneAlergia &&
          styles.tarjetaConAlergia,
      ]}
    >

      {/* ======================================== */}
      {/* ENCABEZADO */}
      {/* ======================================== */}

      <View
        style={
          styles.encabezadoTarjeta
        }
      >

        <Text
          style={
            styles.nombre
          }
        >
          {
            infusion.nombre
          }
        </Text>

        <View
          style={
            styles.estadosContainer
          }
        >

          {bloqueada && (

            <Text
              style={
                styles.estadoBloqueado
              }
            >
              PENDIENTE
            </Text>
          )}

          {informativa && (

            <Text
              style={
                styles.estadoInformativo
              }
            >
              INFO
            </Text>
          )}

        </View>

      </View>

      {/* ======================================== */}
      {/* ALERTA DE ALERGIA */}
      {/* ======================================== */}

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
            El paciente tiene registrada
            una alergia declarada a este
            medicamento.
          </Text>

          <Text
            style={
              styles.alertaAlergiaDetalle
            }
          >
            Verificar antes de su
            administración.
          </Text>

        </View>
      )}

      {/* ======================================== */}
      {/* INFUSIÓN BLOQUEADA */}
      {/* ======================================== */}

      {bloqueada ? (

        <>

          <View
            style={
              styles.advertenciaBloqueada
            }
          >

            <Text
              style={
                styles.textoAdvertencia
              }
            >
              ⚠️ Cálculo automático
              deshabilitado
            </Text>

          </View>

          {
            infusion.observacion &&
            (
              <Text
                style={
                  styles.observacion
                }
              >
                {
                  infusion.observacion
                }
              </Text>
            )
          }

          <Dato
            nombre="Rango"
            valor={
              infusion.rangoDosis
            }
          />

        </>

      ) : (

        // ========================================
        // INFUSIÓN CALCULABLE / INFORMATIVA
        // ========================================

        <>

          {/* ------------------------------------ */}
          {/* FACTOR */}
          {/* ------------------------------------ */}

          {
            infusion.factorPeso !==
              null &&
            (
              <Dato
                nombre="Factor"
                valor={
                  'x' +
                  infusion.factorPeso
                }
              />
            )
          }

          {/* ------------------------------------ */}
          {/* CANTIDAD */}
          {/* ------------------------------------ */}

          {
            infusion
              .cantidadPreparacion !==
              null &&
            (
              <Dato
                nombre="Cantidad"
                valor={
                  infusion
                    .cantidadPreparacion +
                  ' ' +
                  (
                    infusion
                      .unidadPreparacion ??
                    ''
                  )
                }
              />
            )
          }

          {/* ------------------------------------ */}
          {/* VOLUMEN DE PREPARACIÓN */}
          {/* ------------------------------------ */}

          {
            infusion
              .volumenPreparacionMl !==
              null &&
            (
              <Dato
                nombre="Preparar en"
                valor={
                  infusion
                    .volumenPreparacionMl +
                  ' ml'
                }
              />
            )
          }

          {/* ------------------------------------ */}
          {/* SOLUCIÓN */}
          {/* ------------------------------------ */}

          {
            infusion.solucion &&
            (
              <Dato
                nombre="Solución"
                valor={
                  infusion.solucion
                }
              />
            )
          }

          {/* ------------------------------------ */}
          {/* DOSIS A 1 ML/HR */}
          {/* ------------------------------------ */}

          {
            infusion.dosisA1MlHr !==
              null &&
            (
              <Dato
                nombre="A 1 ml/hr"
                valor={
                  formatearNumero(
                    infusion.dosisA1MlHr
                  ) +
                  ' ' +
                  (
                    infusion
                      .unidadDosis ??
                    ''
                  )
                }
                destacado
              />
            )
          }

          {/* ------------------------------------ */}
          {/* RANGO */}
          {/* ------------------------------------ */}

          <Dato
            nombre="Rango"
            valor={
              infusion.rangoDosis
            }
          />

          {/* ------------------------------------ */}
          {/* OBSERVACIÓN */}
          {/* ------------------------------------ */}

          {
            infusion.observacion &&
            (
              <Text
                style={
                  styles.observacion
                }
              >
                {
                  infusion.observacion
                }
              </Text>
            )
          }

        </>
      )}

    </View>
  );
}

// ==================================================
// COMPONENTE DATO
// ==================================================

interface DatoProps {
  nombre: string;
  valor: string;
  destacado?: boolean;
}

function Dato({
  nombre,
  valor,
  destacado = false,
}: DatoProps) {

  return (
    <View
      style={
        styles.filaDato
      }
    >

      <Text
        style={
          styles.nombreDato
        }
      >
        {nombre}
      </Text>

      <Text
        style={
          destacado
            ? styles.valorDestacado
            : styles.valorDato
        }
      >
        {valor}
      </Text>

    </View>
  );
}

// ==================================================
// FORMATEAR NÚMERO
// ==================================================

function formatearNumero(
  valor: number
): string {

  return Number(
    valor.toFixed(
      3
    )
  ).toString();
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
        '#EEF2F6',
    },

    keyboardAvoiding: {
      flex: 1,
    },

    contenido: {
      paddingHorizontal: 18,
      paddingTop: 28,
      paddingBottom: 120,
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

    alergiasNota: {
      fontSize: 10,
      lineHeight: 15,
      color: '#A14C45',
      marginTop: 7,
    },

    // ==================================================
    // BUSCADOR
    // ==================================================

    buscadorEncabezado: {
      marginTop: 2,
      marginBottom: 8,
    },

    buscadorTitulo: {
      fontSize: 16,
      fontWeight: '800',
      color: '#17202A',
    },

    buscadorDescripcion: {
      fontSize: 10,
      lineHeight: 15,
      color: '#667085',
      marginTop: 2,
    },

    buscador: {
      backgroundColor:
        '#FFFFFF',
      borderWidth: 1,
      borderColor:
        '#D2DCE6',
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 14,
      color: '#17202A',
      marginBottom: 12,
    },

    // ==================================================
    // DESCRIPCIÓN
    // ==================================================

    descripcion: {
      fontSize: 10,
      lineHeight: 15,
      color: '#667085',
      marginBottom: 14,
      paddingHorizontal: 2,
    },

    // ==================================================
    // TARJETA
    // ==================================================

    tarjeta: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 16,
      padding: 14,
      marginBottom: 10,
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
      borderLeftWidth: 4,
      borderLeftColor:
        '#6A9BC4',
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

    encabezadoTarjeta: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent:
        'space-between',
      marginBottom: 9,
      gap: 8,
    },

    nombre: {
      fontSize: 17,
      fontWeight: '800',
      color: '#17202A',
      flex: 1,
    },

    estadosContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },

    // ==================================================
    // ESTADOS
    // ==================================================

    estadoBloqueado: {
      fontSize: 9,
      fontWeight: '800',
      color: '#7A5700',
      backgroundColor:
        '#FFF1C7',
      borderRadius: 20,
      paddingHorizontal: 7,
      paddingVertical: 3,
    },

    estadoInformativo: {
      fontSize: 9,
      fontWeight: '800',
      color: '#1565C0',
      backgroundColor:
        '#E6F0FA',
      borderRadius: 20,
      paddingHorizontal: 7,
      paddingVertical: 3,
    },

    // ==================================================
    // ALERTA DE ALERGIA
    // ==================================================

    alertaAlergia: {
      backgroundColor:
        '#FFF1F0',
      borderRadius: 9,
      borderLeftWidth: 4,
      borderLeftColor:
        '#B42318',
      padding: 9,
      marginBottom: 9,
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

    alertaAlergiaDetalle: {
      fontSize: 10,
      lineHeight: 15,
      fontWeight: '800',
      color: '#9A2C25',
      marginTop: 3,
    },

    // ==================================================
    // DATOS
    // ==================================================

    filaDato: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'flex-start',
      paddingVertical: 6,
      borderBottomWidth: 1,
      borderBottomColor:
        '#EEF2F6',
    },

    nombreDato: {
      fontSize: 11,
      lineHeight: 16,
      color: '#667085',
      flex: 1,
      paddingRight: 12,
    },

    valorDato: {
      fontSize: 12,
      lineHeight: 16,
      fontWeight: '700',
      color: '#344054',
      textAlign: 'right',
      flex: 1,
    },

    valorDestacado: {
      fontSize: 17,
      lineHeight: 20,
      fontWeight: '800',
      color: '#0F4C81',
      textAlign: 'right',
      flex: 1,
    },

    // ==================================================
    // OBSERVACIÓN
    // ==================================================

    observacion: {
      fontSize: 10,
      lineHeight: 15,
      color: '#7A8490',
      marginTop: 9,
    },

    // ==================================================
    // BLOQUEADA
    // ==================================================

    advertenciaBloqueada: {
      backgroundColor:
        '#FFF8E7',
      borderRadius: 9,
      padding: 9,
      marginBottom: 7,
      borderLeftWidth: 4,
      borderLeftColor:
        '#D8A600',
    },

    textoAdvertencia: {
      fontSize: 11,
      fontWeight: '800',
      color: '#7A5700',
    },

    // ==================================================
    // SIN RESULTADOS
    // ==================================================

    sinResultados: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 14,
      padding: 15,
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
    },

    sinResultadosTexto: {
      fontSize: 12,
      textAlign: 'center',
      color: '#667085',
    },

    // ==================================================
    // VOLVER
    // ==================================================

  });
