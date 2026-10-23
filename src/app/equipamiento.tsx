import { router, useLocalSearchParams } from 'expo-router';

import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { obtenerEquipamiento } from '../domain/equipment/equipment';

import PesoPacienteBanner from '@/components/PesoPacienteBanner';

import type {
  OrigenPeso,
} from '@/domain/patient/weightOrigin';

export default function EquipamientoScreen() {

  const parametros =
    useLocalSearchParams<{
      peso: string;
      origenPeso?: OrigenPeso;
    }>();

  const peso = Number(parametros.peso);

  const origenPeso: OrigenPeso =
    parametros.origenPeso ?? 'medido';

  const equipamiento =
    obtenerEquipamiento(peso);
 

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.contenido}>

        <Text style={styles.titulo}>
          Equipamiento
        </Text>

        <PesoPacienteBanner
          pesoKg={peso}
          origenPeso={origenPeso}
        />

        {!equipamiento ? (
          <View style={styles.advertencia}>
            <Text style={styles.textoAdvertencia}>
              No existe información en la tabla para este peso.
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.referencia}>
              Referencia utilizada: {equipamiento.pesoReferencia} kg
            </Text>

            <Text style={styles.edad}>
              Edad de referencia: {equipamiento.edadReferencia}
            </Text>

            <Dato
              nombre="Tubo endotraqueal (TET)"
              valor={equipamiento.tet}
            />

            <Dato
              nombre="Distancia labio"
              valor={equipamiento.distanciaLabio}
            />

            <Dato
              nombre="Distancia nariz"
              valor={equipamiento.distanciaNariz}
            />

            <Dato
              nombre="Hoja de laringoscopio"
              valor={equipamiento.hojaLaringoscopio}
            />

            <Dato
              nombre="Sonda de aspiración"
              valor={equipamiento.sondaAspiracion}
            />

            <Dato
              nombre="SNG"
              valor={equipamiento.sng}
            />

            <Dato
              nombre="Sonda Foley"
              valor={equipamiento.sondaFoley}
            />

            <Dato
              nombre="Sonda pleural"
              valor={equipamiento.sondaPleural}
            />
          </>
        )}

        <Pressable
          style={styles.botonVolver}
          onPress={() => router.back()}
        >
          <Text style={styles.textoBotonVolver}>
            VOLVER A REANIMACIÓN
          </Text>
        </Pressable>

      </ScrollView>
    </SafeAreaView>
  );
}

interface DatoProps {
  nombre: string;
  valor: string | number;
}

function Dato({ nombre, valor }: DatoProps) {
  return (
    <View style={styles.tarjeta}>
      <Text style={styles.nombreDato}>
        {nombre}
      </Text>

      <Text style={styles.valorDato}>
        {valor}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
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

  tarjeta: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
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

  advertencia: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },

  textoAdvertencia: {
    fontSize: 16,
  },

  botonVolver: {
    borderWidth: 1,
    borderColor: '#1565C0',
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