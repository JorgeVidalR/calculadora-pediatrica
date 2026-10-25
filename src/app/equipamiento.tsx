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
  obtenerEquipamiento,
} from '../domain/equipment/equipment';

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

export default function EquipamientoScreen() {

  // ------------------------------------------------
  // PARÁMETROS DE NAVEGACIÓN
  // ------------------------------------------------

  const parametros =
    useLocalSearchParams<{
      peso?: string | string[];
      origenPeso?: OrigenPeso;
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

  // Este cálculo se ejecuta solamente
  // después de comprobar que el peso
  // es un número válido mayor que cero.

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
          Equipamiento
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

            <Text
              style={
                styles.referencia
              }
            >
              Referencia utilizada:{' '}
              {
                equipamiento.pesoReferencia
              }{' '}
              kg
            </Text>

            <Text
              style={
                styles.edad
              }
            >
              Edad de referencia:{' '}
              {
                equipamiento.edadReferencia
              }
            </Text>

            {/* ------------------------------------ */}
            {/* TUBO ENDOTRAQUEAL */}
            {/* ------------------------------------ */}

            <Dato
              nombre="Tubo endotraqueal (TET)"
              valor={
                equipamiento.tet
              }
            />

            {/* ------------------------------------ */}
            {/* DISTANCIA LABIO */}
            {/* ------------------------------------ */}

            <Dato
              nombre="Distancia labio"
              valor={
                equipamiento.distanciaLabio
              }
            />

            {/* ------------------------------------ */}
            {/* DISTANCIA NARIZ */}
            {/* ------------------------------------ */}

            <Dato
              nombre="Distancia nariz"
              valor={
                equipamiento.distanciaNariz
              }
            />

            {/* ------------------------------------ */}
            {/* HOJA DE LARINGOSCOPIO */}
            {/* ------------------------------------ */}

            <Dato
              nombre="Hoja de laringoscopio"
              valor={
                equipamiento.hojaLaringoscopio
              }
            />

            {/* ------------------------------------ */}
            {/* SONDA DE ASPIRACIÓN */}
            {/* ------------------------------------ */}

            <Dato
              nombre="Sonda de aspiración"
              valor={
                equipamiento.sondaAspiracion
              }
            />

            {/* ------------------------------------ */}
            {/* SNG */}
            {/* ------------------------------------ */}

            <Dato
              nombre="SNG"
              valor={
                equipamiento.sng
              }
            />

            {/* ------------------------------------ */}
            {/* SONDA FOLEY */}
            {/* ------------------------------------ */}

            <Dato
              nombre="Sonda Foley"
              valor={
                equipamiento.sondaFoley
              }
            />

            {/* ------------------------------------ */}
            {/* SONDA PLEURAL */}
            {/* ------------------------------------ */}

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
      style={
        styles.tarjeta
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
          styles.valorDato
        }
      >
        {valor}
      </Text>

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
    // REFERENCIA
    // ------------------------------------------------

    referencia: {
      fontSize: 16,
      fontWeight: '600',
      marginTop: 8,
    },

    edad: {
      fontSize: 15,
      color: '#666666',
      marginTop: 4,
      marginBottom: 20,
    },

    // ------------------------------------------------
    // TARJETAS
    // ------------------------------------------------

    tarjeta: {
      backgroundColor:
        '#FFFFFF',
      padding: 18,
      borderRadius: 12,
      marginBottom: 12,
      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'center',
    },

    nombreDato: {
      fontSize: 16,
      flex: 1,
      paddingRight: 15,
    },

    valorDato: {
      fontSize: 20,
      fontWeight: '700',
    },

    // ------------------------------------------------
    // ADVERTENCIA
    // ------------------------------------------------

    advertencia: {
      backgroundColor:
        '#FFFFFF',
      padding: 20,
      borderRadius: 12,
      marginBottom: 20,
    },

    textoAdvertencia: {
      fontSize: 16,
    },

    // ------------------------------------------------
    // VOLVER
    // ------------------------------------------------

    botonVolver: {
      borderWidth: 1,
      borderColor:
        '#1565C0',
      borderRadius: 12,
      paddingVertical: 15,
      marginTop: 16,
    },

    textoBotonVolver: {
      color: '#1565C0',
      textAlign: 'center',
      fontWeight: '700',
      fontSize: 16,
    },
  });