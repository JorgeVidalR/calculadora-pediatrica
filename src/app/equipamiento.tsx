import {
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
  obtenerEquipamiento,
} from '../domain/equipment/equipment';

import PesoPacienteBanner
  from '@/components/PesoPacienteBanner';

import PesoInvalidoScreen
  from '@/components/PesoInvalidoScreen';

import AccesosRapidosReanimacion
  from '@/components/AccesosRapidosReanimacion';

import {
  obtenerPesoDesdeParametro,
} from '@/domain/patient/routeWeight';

import {
  deserializarAlergias,
} from '@/domain/patient/allergies';

import type {
  OrigenPeso,
} from '@/domain/patient/weightOrigin';

// ==================================================
// PANTALLA
// ==================================================

export default function EquipamientoScreen() {

  // ------------------------------------------------
  // PARÁMETROS DE NAVEGACIÓN
  // ------------------------------------------------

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

  // ------------------------------------------------
  // VALIDAR PESO
  // ------------------------------------------------

  const peso =
    obtenerPesoDesdeParametro(
      parametros.peso
    );

  // ------------------------------------------------
  // ORIGEN DEL PESO
  // ------------------------------------------------

  const origenPeso:
    OrigenPeso =
      parametros.origenPeso ??
      'medido';

  // ------------------------------------------------
  // ALERGIAS
  // ------------------------------------------------

  const alergias =
    deserializarAlergias(
      parametros.alergias
    );

  // ------------------------------------------------
  // FUENTE DEL PESO
  // ------------------------------------------------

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
  // OBTENER EQUIPAMIENTO
  // ==================================================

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
            Equipamiento
          </Text>

          <Text
            style={
              styles.subtitulo
            }
          >
            Referencias de equipamiento según el peso del paciente.
          </Text>
        </View>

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
          moduloActivo="equipamiento"
          fuentePeso={
            fuentePeso
          }
          moduloEquipamientoVisitado={
            moduloEquipamientoVisitado ||
            true
          }
          moduloMedicamentosVisitado={
            moduloMedicamentosVisitado ||
            false
          }
          moduloInfusionesVisitado={
            moduloInfusionesVisitado ||
            false
          }
        />

        {/* ======================================== */}
        {/* SIN INFORMACIÓN */}
        {/* ======================================== */}

        {!equipamiento ? (

          <View
            style={
              styles.advertencia
            }
          >

            <Text
              style={
                styles.textoAdvertencia
              }
            >
              No existe información en
              la tabla para este peso.
            </Text>

          </View>

        ) : (

          // ========================================
          // INFORMACIÓN DE EQUIPAMIENTO
          // ========================================

          <>

            <View
              style={
                styles.referenciaContainer
              }
            >
              <View
                style={
                  styles.referenciaBloque
                }
              >
                <Text
                  style={
                    styles.referenciaEtiqueta
                  }
                >
                  PESO DE REFERENCIA
                </Text>

                <Text
                  style={
                    styles.referenciaValor
                  }
                >
                  {
                    equipamiento.pesoReferencia
                  } kg
                </Text>
              </View>

              <View
                style={
                  styles.referenciaBloque
                }
              >
                <Text
                  style={
                    styles.referenciaEtiqueta
                  }
                >
                  EDAD DE REFERENCIA
                </Text>

                <Text
                  style={
                    styles.edad
                  }
                >
                  {
                    formatearEdadReferencia(
                      String(
                        equipamiento.edadReferencia
                      )
                    )
                  }
                </Text>
              </View>
            </View>

            <Dato
              nombre="Tubo endotraqueal (TET)"
              valor={
                equipamiento.tet
              }
            />

            <Dato
              nombre="Distancia labio"
              valor={
                equipamiento.distanciaLabio
              }
            />

            <Dato
              nombre="Distancia nariz"
              valor={
                equipamiento.distanciaNariz
              }
            />

            <Dato
              nombre="Hoja de laringoscopio"
              valor={
                equipamiento.hojaLaringoscopio
              }
            />

            <Dato
              nombre="Sonda de aspiración"
              valor={
                equipamiento.sondaAspiracion
              }
            />

            <Dato
              nombre="SNG"
              valor={
                equipamiento.sng
              }
            />

            <Dato
              nombre="Sonda Foley"
              valor={
                equipamiento.sondaFoley
              }
            />

            <Dato
              nombre="Sonda pleural"
              valor={
                equipamiento.sondaPleural
              }
            />

          </>
        )}

        {/* ======================================== */}
        {/* VOLVER */}
        {/* ======================================== */}

        

      </ScrollView>

    </SafeAreaView>
  );
}

// ==================================================
// EDAD DE REFERENCIA LEGIBLE
// ==================================================

function formatearEdadReferencia(
  edadReferencia: string
): string {

  const edadNormalizada =
    edadReferencia
      .trim()
      .toUpperCase();

  if (
    edadNormalizada ===
    'RNPT'
  ) {
    return 'Recién nacido pretérmino';
  }

  if (
    edadNormalizada ===
    'RNT'
  ) {
    return 'Recién nacido de término';
  }

  return edadReferencia;
}

// ==================================================
// COMPONENTE DATO
// ==================================================

interface DatoProps {
  nombre: string;
  valor: string | number;
}

function Dato({
  nombre,
  valor,
}: DatoProps) {

  return (
    <View
      style={[
        styles.tarjeta,
        styles.tarjetaEquipo,
      ]}
    >

      <Text
        style={
          styles.nombreDato
        }
      >
        {nombre}
      </Text>

      <View
        style={
          styles.medidaContainer
        }
      >
        <Text
          style={
            styles.medidaEtiqueta
          }
        >
          MEDIDA / TAMAÑO
        </Text>

        <Text
          style={
            styles.valorDato
          }
        >
          {valor}
        </Text>
      </View>

    </View>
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

    descripcion: {
      fontSize: 12,
      lineHeight: 17,
      color: '#667085',
      marginBottom: 14,
    },

    // ==================================================
    // SECCIONES
    // ==================================================

    seccionTitulo: {
      fontSize: 18,
      fontWeight: '800',
      color: '#17202A',
      marginTop: 4,
      marginBottom: 10,
    },

    seccionDescripcion: {
      fontSize: 11,
      lineHeight: 16,
      color: '#667085',
      marginBottom: 10,
    },

    referenciaContainer: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 12,
    },

    referenciaBloque: {
      flex: 1,
      backgroundColor:
        '#F8FAFC',
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
      borderRadius: 12,
      paddingHorizontal: 10,
      paddingVertical: 9,
    },

    referenciaEtiqueta: {
      fontSize: 8,
      fontWeight: '800',
      letterSpacing: 0.5,
      color: '#667085',
      marginBottom: 3,
    },

    referenciaValor: {
      fontSize: 15,
      fontWeight: '800',
      color: '#0F4C81',
    },

    edad: {
      fontSize: 12,
      lineHeight: 16,
      fontWeight: '700',
      color: '#344054',
    },

    // ==================================================
    // TARJETAS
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

    tarjetaEquipo: {
      paddingVertical: 15,
      paddingHorizontal: 14,
    },

    nombreDato: {
      fontSize: 17,
      lineHeight: 21,
      fontWeight: '800',
      color: '#17202A',
      marginBottom: 9,
    },

    medidaContainer: {
      backgroundColor:
        '#EDF5FC',
      borderRadius: 10,
      paddingHorizontal: 11,
      paddingVertical: 9,
      borderLeftWidth: 3,
      borderLeftColor:
        '#1565C0',
    },

    medidaEtiqueta: {
      fontSize: 8,
      fontWeight: '800',
      letterSpacing: 0.6,
      color: '#667085',
      marginBottom: 2,
    },

    valorDato: {
      fontSize: 27,
      lineHeight: 31,
      fontWeight: '800',
      color: '#0F4C81',
    },

    tarjetaDestacada: {
      borderLeftColor:
        '#1565C0',
      backgroundColor:
        '#FCFEFF',
    },

    tarjetaAdvertencia: {
      borderLeftColor:
        '#D8A600',
      backgroundColor:
        '#FFFDF7',
    },

    encabezadoTarjeta: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 5,
    },

    nombre: {
      fontSize: 16,
      fontWeight: '800',
      color: '#17202A',
    },

    valor: {
      fontSize: 22,
      fontWeight: '800',
      color: '#0F4C81',
      marginTop: 4,
    },

    dato: {
      fontSize: 18,
      fontWeight: '800',
      color: '#0F4C81',
      marginTop: 4,
    },

    detalle: {
      fontSize: 11,
      lineHeight: 16,
      color: '#667085',
      marginTop: 3,
    },

    etiqueta: {
      alignSelf: 'flex-start',
      backgroundColor:
        '#E6F0FA',
      borderRadius: 20,
      paddingHorizontal: 8,
      paddingVertical: 4,
      marginTop: 5,
    },

    etiquetaTexto: {
      fontSize: 9,
      fontWeight: '800',
      color: '#1565C0',
      letterSpacing: 0.4,
    },

    pendiente: {
      fontSize: 12,
      lineHeight: 17,
      color: '#7A8490',
      marginTop: 4,
    },

    // ==================================================
    // PESO / BANNER
    // ==================================================

    pesoContainer: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 16,
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
      padding: 14,
      marginBottom: 14,
    },

    pesoLabel: {
      fontSize: 10,
      fontWeight: '800',
      color: '#667085',
      letterSpacing: 0.5,
    },

    peso: {
      fontSize: 30,
      fontWeight: '800',
      color: '#17202A',
      marginTop: 2,
    },

    // ==================================================
    // ALERTAS
    // ==================================================

    advertencia: {
      backgroundColor:
        '#FFF8E7',
      borderRadius: 10,
      padding: 10,
      borderLeftWidth: 4,
      borderLeftColor:
        '#D8A600',
      marginBottom: 12,
    },

    advertenciaTitulo: {
      fontSize: 11,
      fontWeight: '800',
      color: '#7A5700',
    },

    advertenciaTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#7A5700',
      marginTop: 2,
    },

    // ==================================================
    // BOTONES
    // ==================================================

    botonVolver: {
      marginTop: 14,
      borderWidth: 1,
      borderColor:
        '#C8D6E5',
      borderRadius: 12,
      paddingVertical: 13,
      backgroundColor:
        '#FFFFFF',
    },

    textoVolver: {
      color: '#344054',
      textAlign: 'center',
      fontWeight: '700',
      fontSize: 13,
    },

    boton: {
      borderRadius: 11,
      paddingVertical: 12,
      paddingHorizontal: 12,
      backgroundColor:
        '#0F4C81',
      alignItems: 'center',
      justifyContent: 'center',
    },

    botonTexto: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '800',
      textAlign: 'center',
    },

    // ==================================================
    // COMPATIBILIDAD CON ESTILOS EXISTENTES
    // ==================================================

    item: {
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

    itemTitulo: {
      fontSize: 16,
      fontWeight: '800',
      color: '#17202A',
    },

    itemValor: {
      fontSize: 21,
      fontWeight: '800',
      color: '#0F4C81',
      marginTop: 4,
    },

    itemDetalle: {
      fontSize: 11,
      lineHeight: 16,
      color: '#667085',
      marginTop: 3,
    },

    card: {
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

    cardTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: '#17202A',
    },

    cardValue: {
      fontSize: 21,
      fontWeight: '800',
      color: '#0F4C81',
      marginTop: 4,
    },

    cardDetail: {
      fontSize: 11,
      lineHeight: 16,
      color: '#667085',
      marginTop: 3,
    },
  });
