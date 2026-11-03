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
          Infusiones continuas
        </Text>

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
              Las infusiones que coincidan
              con una alergia declarada
              serán destacadas.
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
              La aplicación no infiere
              alergias cruzadas ni
              recomienda medicamentos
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
          Los valores se calculan a
          partir del peso ingresado y de
          las reglas registradas en la
          Hoja de PARO vigente.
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
            VOLVER A REANIMACIÓN
          </Text>

        </Pressable>

      </ScrollView>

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
      marginBottom: 20,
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
      marginBottom: 16,
    },

    // ==================================================
    // DESCRIPCIÓN
    // ==================================================

    descripcion: {
      fontSize: 14,
      lineHeight: 20,
      color: '#666666',
      marginBottom: 22,
    },

    // ==================================================
    // TARJETA
    // ==================================================

    tarjeta: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 14,
      padding: 18,
      marginBottom: 14,
    },

    tarjetaConAlergia: {
      borderWidth: 2,
      borderColor:
        '#B00020',
    },

    encabezadoTarjeta: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent:
        'space-between',
      marginBottom: 12,
    },

    nombre: {
      fontSize: 20,
      fontWeight: '700',
      flex: 1,
    },

    estadosContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },

    // ==================================================
    // ESTADOS
    // ==================================================

    estadoBloqueado: {
      fontSize: 11,
      fontWeight: '700',
      marginLeft: 10,
    },

    estadoInformativo: {
      fontSize: 11,
      fontWeight: '700',
      color: '#666666',
      marginLeft: 10,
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
      marginBottom: 12,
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
    // DATOS
    // ==================================================

    filaDato: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'flex-start',
      paddingVertical: 7,
    },

    nombreDato: {
      fontSize: 15,
      color: '#666666',
      flex: 1,
      paddingRight: 15,
    },

    valorDato: {
      fontSize: 15,
      fontWeight: '600',
      textAlign: 'right',
      flex: 1,
    },

    valorDestacado: {
      fontSize: 17,
      fontWeight: '700',
      textAlign: 'right',
      flex: 1,
    },

    // ==================================================
    // OBSERVACIÓN
    // ==================================================

    observacion: {
      fontSize: 13,
      lineHeight: 18,
      color: '#666666',
      marginTop: 12,
    },

    // ==================================================
    // BLOQUEADA
    // ==================================================

    advertenciaBloqueada: {
      paddingVertical: 10,
      marginBottom: 6,
    },

    textoAdvertencia: {
      fontSize: 14,
      fontWeight: '700',
    },

    // ==================================================
    // SIN RESULTADOS
    // ==================================================

    sinResultados: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 12,
      padding: 20,
    },

    sinResultadosTexto: {
      fontSize: 16,
      textAlign: 'center',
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

    textoBotonVolver: {
      color: '#1565C0',
      textAlign: 'center',
      fontWeight: '700',
      fontSize: 16,
    },
  });