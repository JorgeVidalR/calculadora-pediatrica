import {
  router,
} from 'expo-router';

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type {
  OrigenPeso,
} from '@/domain/patient/weightOrigin';

import {
  serializarAlergias,
} from '@/domain/patient/allergies';

type ModuloActivo =
  | 'reanimacion'
  | 'equipamiento'
  | 'medicamentos'
  | 'infusiones';

interface AccesosRapidosReanimacionProps {
  peso: number;
  origenPeso: OrigenPeso;
  alergias?: string[];
  moduloActivo: ModuloActivo;
  fuentePeso?: string;
  cambiarPesoConBack?: boolean;
  onAbrirEquipamiento?: () => void;
  onAbrirMedicamentos?: () => void;
  onAbrirInfusiones?: () => void;
  moduloEquipamientoVisitado?: boolean;
  moduloMedicamentosVisitado?: boolean;
  moduloInfusionesVisitado?: boolean;
}

export default function AccesosRapidosReanimacion({
  peso,
  origenPeso,
  alergias = [],
  moduloActivo,
  fuentePeso,
  cambiarPesoConBack = false,
  onAbrirEquipamiento,
  onAbrirMedicamentos,
  onAbrirInfusiones,
  moduloEquipamientoVisitado = false,
  moduloMedicamentosVisitado = false,
  moduloInfusionesVisitado = false,
}: AccesosRapidosReanimacionProps) {

  const alergiasSerializadas =
    serializarAlergias(
      alergias
    );

  const navegarA =
    (
      pathname:
        | '/equipamiento'
        | '/medicamentos'
        | '/infusiones'
    ) => {

      const equipamientoVisitado =
        moduloEquipamientoVisitado ||
        pathname ===
          '/equipamiento';

      const medicamentosVisitado =
        moduloMedicamentosVisitado ||
        pathname ===
          '/medicamentos';

      const infusionesVisitado =
        moduloInfusionesVisitado ||
        pathname ===
          '/infusiones';

      if (
        pathname ===
        '/equipamiento'
      ) {
        onAbrirEquipamiento?.();
      }

      if (
        pathname ===
        '/medicamentos'
      ) {
        onAbrirMedicamentos?.();
      }

      if (
        pathname ===
        '/infusiones'
      ) {
        onAbrirInfusiones?.();
      }

      router.push({
        pathname,

        params: {
          peso:
            peso.toString(),

          origenPeso,

          alergias:
            alergiasSerializadas,

          fuentePeso:
            fuentePeso ?? '',

          moduloEquipamiento:
            equipamientoVisitado
              ? '1'
              : '0',

          moduloMedicamentos:
            medicamentosVisitado
              ? '1'
              : '0',

          moduloInfusiones:
            infusionesVisitado
              ? '1'
              : '0',
        },
      });
    };

  const volverAReanimacion =
    () => {

      router.replace({
        pathname:
          '/reanimacion',

        params: {
          peso:
            peso.toString(),

          origenPeso,

          alergias:
            alergiasSerializadas,

          fuentePeso:
            fuentePeso ?? '',

          moduloEquipamiento:
            moduloEquipamientoVisitado
              ? '1'
              : '0',

          moduloMedicamentos:
            moduloMedicamentosVisitado
              ? '1'
              : '0',

          moduloInfusiones:
            moduloInfusionesVisitado
              ? '1'
              : '0',
        },
      });
    };

  const cambiarPeso =
    () => {

      if (
        cambiarPesoConBack
      ) {

        router.back();

        return;
      }

      router.dismissAll();
    };

  const finalizarConsulta =
    () => {

      router.push({
        pathname:
          '/finalizar-consulta',

        params: {
          peso:
            peso.toString(),

          origenPeso,

          alergias:
            alergiasSerializadas,

          fuentePeso:
            fuentePeso ?? '',

          moduloEquipamiento:
            moduloEquipamientoVisitado
              ? '1'
              : '0',

          moduloMedicamentos:
            moduloMedicamentosVisitado
              ? '1'
              : '0',

          moduloInfusiones:
            moduloInfusionesVisitado
              ? '1'
              : '0',
        },
      });
    };

  return (
    <View
      style={
        styles.container
      }
    >

      <Text
        style={
          styles.titulo
        }
      >
        Accesos rápidos
      </Text>

      <Text
        style={
          styles.descripcion
        }
      >
        Cambia de módulo sin perder los datos de la consulta.
      </Text>

      {
        moduloActivo !==
          'reanimacion' &&
        (
          <Pressable
            style={
              styles.volverReanimacion
            }
            onPress={
              volverAReanimacion
            }
          >

            <Text
              style={
                styles.volverReanimacionTexto
              }
            >
              ← VOLVER A REANIMACIÓN
            </Text>

          </Pressable>
        )
      }

      <View
        style={
          styles.grid
        }
      >

        <BotonAcceso
          texto="EQUIPAMIENTO"
          activo={
            moduloActivo ===
            'equipamiento'
          }
          onPress={() =>
            navegarA(
              '/equipamiento'
            )
          }
        />

        <BotonAcceso
          texto="MEDICAMENTOS"
          activo={
            moduloActivo ===
            'medicamentos'
          }
          onPress={() =>
            navegarA(
              '/medicamentos'
            )
          }
        />

        <BotonAcceso
          texto="INFUSIONES"
          activo={
            moduloActivo ===
            'infusiones'
          }
          onPress={() =>
            navegarA(
              '/infusiones'
            )
          }
        />

        <BotonAcceso
          texto="CAMBIAR PESO"
          activo={
            false
          }
          onPress={
            cambiarPeso
          }
        />

      </View>

      <Pressable
        style={
          styles.finalizar
        }
        onPress={
          finalizarConsulta
        }
      >

        <Text
          style={
            styles.finalizarTexto
          }
        >
          FINALIZAR CONSULTA
        </Text>

      </Pressable>

    </View>
  );
}

function BotonAcceso({
  texto,
  activo,
  onPress,
}: {
  texto: string;
  activo: boolean;
  onPress: () => void;
}) {

  return (
    <Pressable
      style={[
        styles.boton,

        activo &&
          styles.botonActivo,
      ]}
      disabled={
        activo
      }
      onPress={
        onPress
      }
    >

      <Text
        style={[
          styles.botonTexto,

          activo &&
            styles.botonTextoActivo,
        ]}
      >
        {texto}
      </Text>

    </Pressable>
  );
}

const styles =
  StyleSheet.create({

    container: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 16,
      padding: 14,
      marginBottom: 18,
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
    },

    titulo: {
      fontSize: 16,
      fontWeight: '800',
      color: '#17202A',
    },

    descripcion: {
      fontSize: 10,
      lineHeight: 15,
      color: '#667085',
      marginTop: 2,
      marginBottom: 11,
    },

    volverReanimacion: {
      backgroundColor:
        '#F4F9FE',
      borderWidth: 1,
      borderColor:
        '#BFD3E5',
      borderRadius: 10,
      paddingVertical: 10,
      paddingHorizontal: 10,
      alignItems: 'center',
      marginBottom: 9,
    },

    volverReanimacionTexto: {
      color: '#0F4C81',
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 0.2,
    },

    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent:
        'space-between',
      rowGap: 8,
    },

    boton: {
      width: '48.5%',
      minHeight: 44,
      borderWidth: 1,
      borderColor:
        '#D2DCE6',
      borderRadius: 10,
      paddingVertical: 10,
      paddingHorizontal: 8,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor:
        '#F8FAFC',
    },

    botonActivo: {
      backgroundColor:
        '#E6F0FA',
      borderColor:
        '#8FB7D8',
      borderWidth: 1,
    },

    botonTexto: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 0.3,
      color: '#344054',
      textAlign: 'center',
    },

    botonTextoActivo: {
      color: '#0F4C81',
    },

    finalizar: {
      backgroundColor:
        '#1F7A4D',
      borderRadius: 11,
      paddingVertical: 13,
      marginTop: 10,
      alignItems: 'center',
      borderWidth: 1,
      borderColor:
        '#17613C',
    },

    finalizarTexto: {
      color:
        '#FFFFFF',
      fontSize: 12,
      fontWeight: '800',
      letterSpacing: 0.4,
      textAlign: 'center',
    },
  });
