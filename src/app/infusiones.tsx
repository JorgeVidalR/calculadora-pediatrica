import {
  router,
  useLocalSearchParams,
} from 'expo-router';

import { useState } from 'react';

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
  ResultadoInfusion,
} from '../domain/infusions/infusionRules';

export default function InfusionesScreen() {
  const parametros =
    useLocalSearchParams();

  const peso = Number(
    parametros.peso
  );

  const [busqueda, setBusqueda] =
    useState('');

  const infusiones =
    calcularInfusiones(peso);

  const infusionesFiltradas =
    infusiones.filter(
      (infusion) =>
        infusion.nombre
          .toLowerCase()
          .includes(
            busqueda.toLowerCase()
          )
    );

  return (
    <SafeAreaView
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={
          styles.contenido
        }
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.titulo}>
          Infusiones continuas
        </Text>

        <View
          style={styles.pesoContainer}
        >
          <Text
            style={styles.pesoLabel}
          >
            Peso del paciente
          </Text>

          <Text style={styles.peso}>
            {peso} kg
          </Text>
        </View>

        <TextInput
          style={styles.buscador}
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar infusión..."
        />

        <Text
          style={styles.descripcion}
        >
          Los valores se calculan a
          partir del peso ingresado y de
          las reglas registradas en la
          Hoja de PARO vigente.
        </Text>

        {infusionesFiltradas.map(
          (infusion) => (
            <TarjetaInfusion
              key={infusion.nombre}
              infusion={infusion}
            />
          )
        )}

        {infusionesFiltradas.length ===
          0 && (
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
        )}

        <Pressable
          style={styles.botonVolver}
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

interface TarjetaInfusionProps {
  infusion: ResultadoInfusion;
}

function TarjetaInfusion({
  infusion,
}: TarjetaInfusionProps) {
  const bloqueada =
    infusion.estado ===
    'bloqueada';

  const informativa =
    infusion.estado ===
    'informativa';

  return (
    <View style={styles.tarjeta}>
      <View
        style={styles.encabezadoTarjeta}
      >
        <Text style={styles.nombre}>
          {infusion.nombre}
        </Text>

        {bloqueada && (
          <Text
            style={styles.estadoBloqueado}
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

          {infusion.observacion && (
            <Text
              style={
                styles.observacion
              }
            >
              {infusion.observacion}
            </Text>
          )}

          <Dato
            nombre="Rango"
            valor={
              infusion.rangoDosis
            }
          />
        </>
      ) : (
        <>
          {infusion.factorPeso !==
            null && (
            <Dato
              nombre="Factor"
              valor={
                'x' +
                infusion.factorPeso
              }
            />
          )}

          {infusion
            .cantidadPreparacion !==
            null && (
            <Dato
              nombre="Cantidad"
              valor={
                infusion
                  .cantidadPreparacion +
                ' ' +
                (infusion
                  .unidadPreparacion ??
                  '')
              }
            />
          )}

          {infusion
            .volumenPreparacionMl !==
            null && (
            <Dato
              nombre="Preparar en"
              valor={
                infusion
                  .volumenPreparacionMl +
                ' ml'
              }
            />
          )}

          {infusion.solucion && (
            <Dato
              nombre="Solución"
              valor={
                infusion.solucion
              }
            />
          )}

          {infusion.dosisA1MlHr !==
            null && (
            <Dato
              nombre="A 1 ml/hr"
              valor={
                formatearNumero(
                  infusion.dosisA1MlHr
                ) +
                ' ' +
                (infusion.unidadDosis ??
                  '')
              }
              destacado
            />
          )}

          <Dato
            nombre="Rango"
            valor={
              infusion.rangoDosis
            }
          />

          {infusion.observacion && (
            <Text
              style={
                styles.observacion
              }
            >
              {infusion.observacion}
            </Text>
          )}
        </>
      )}
    </View>
  );
}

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
    <View style={styles.filaDato}>
      <Text
        style={styles.nombreDato}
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

function formatearNumero(
  valor: number
): string {
  return Number(
    valor.toFixed(3)
  ).toString();
}

const styles =
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#F5F7FA',
    },

    contenido: {
      padding: 24,
      paddingTop: 60,
      paddingBottom: 40,
    },

    titulo: {
      fontSize: 28,
      fontWeight: '700',
      marginBottom: 20,
    },

    pesoContainer: {
      backgroundColor: '#FFFFFF',
      borderRadius: 14,
      padding: 18,
      marginBottom: 18,
    },

    pesoLabel: {
      fontSize: 14,
      color: '#666666',
    },

    peso: {
      fontSize: 30,
      fontWeight: '700',
      marginTop: 4,
    },

    buscador: {
      backgroundColor: '#FFFFFF',
      borderWidth: 1,
      borderColor: '#B8C0CC',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 13,
      fontSize: 16,
      marginBottom: 16,
    },

    descripcion: {
      fontSize: 14,
      lineHeight: 20,
      color: '#666666',
      marginBottom: 22,
    },

    tarjeta: {
      backgroundColor: '#FFFFFF',
      borderRadius: 14,
      padding: 18,
      marginBottom: 14,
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

    observacion: {
      fontSize: 13,
      lineHeight: 18,
      color: '#666666',
      marginTop: 12,
    },

    advertenciaBloqueada: {
      paddingVertical: 10,
      marginBottom: 6,
    },

    textoAdvertencia: {
      fontSize: 14,
      fontWeight: '700',
    },

    sinResultados: {
      backgroundColor: '#FFFFFF',
      borderRadius: 12,
      padding: 20,
    },

    sinResultadosTexto: {
      fontSize: 16,
      textAlign: 'center',
      color: '#666666',
    },

    botonVolver: {
      borderWidth: 1,
      borderColor: '#1565C0',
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