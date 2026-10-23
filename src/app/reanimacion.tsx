import { router, useLocalSearchParams } from 'expo-router';
import { calcularDesfibrilacion } from '@/domain/resuscitation/energy';
import { calcularAdrenalina } from '../domain/medications/adrenaline';
import { obtenerEquipamiento } from '@/domain/equipment/equipment';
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

export default function ReanimacionScreen() {

  const parametros = useLocalSearchParams<{ peso: string; origenPeso?: OrigenPeso;}>();

  const peso = Number(parametros.peso);

  const origenPeso: OrigenPeso = parametros.origenPeso ?? 'medido';

  const pesoEsEstimado = origenPeso === 'estimado';

  const adrenalina = calcularAdrenalina(peso);

  const desfibrilacion = calcularDesfibrilacion(peso);

  const equipamiento = obtenerEquipamiento(peso);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.contenido}>
        
        <Text style={styles.titulo}>
          Reanimación Pediátrica
        </Text>

        <View style={styles.pesoContainer}>
          <Text style={styles.pesoLabel}>
            Peso del paciente
          </Text>

          <Text style={styles.peso}>
            {peso} kg
          </Text>

          {pesoEsEstimado && (
            <View
              style={
                styles.advertenciaPesoEstimado
              }
            >
              <Text
                style={
                  styles.advertenciaPesoTitulo
                }
              >
                ⚠ PESO ESTIMADO
              </Text>

              <Text
                style={
                  styles.advertenciaPesoTexto
                }
              >
                Los cálculos de esta pantalla
                utilizan un peso estimado y no
                un peso medido directamente.
              </Text>
           </View>
          )}

        </View>

        <Text style={styles.seccionTitulo}>
          Información prioritaria
        </Text>

        <View style={styles.tarjeta}>
          <Text style={styles.numero}>1</Text>

          <View style={styles.informacion}>
            <Text style={styles.nombre}>
              Adrenalina
            </Text>
            
            <Text style={styles.dato}>
              Dosis: {adrenalina.dosisTotalMg.toFixed(3)} mg
            </Text>
            
            <Text style={styles.dato}>
              Volumen: {adrenalina.volumenMl.toFixed(2)} ml
            </Text>
            
            <Text style={styles.detalle}>
              {adrenalina.dosisPorKgMg} mg/kg
            </Text>
            
            <Text style={styles.detalle}>
              Concentración: {adrenalina.concentracionMgMl} mg/ml
            </Text>
            
            <Text style={styles.detalle}>
              Preparación: {adrenalina.preparacion}
              </Text>
            </View>
          </View>

        
        <View style={styles.tarjeta}>
          <Text style={styles.numero}>2</Text>

          <View style={styles.informacion}>
            <Text style={styles.nombre}>
              Masaje externo
            </Text>

            <Text style={styles.pendiente}>
              Información pendiente
            </Text>
          </View>
        </View>

        <View style={styles.tarjeta}>
          <Text style={styles.numero}>3</Text>

          <View style={styles.informacion}>
            <Text style={styles.nombre}>
              Tubo endotraqueal
            </Text>

            {equipamiento ? (
              <>
                <Text style={styles.dato}>
                  TET: {equipamiento.tet}
                </Text>

                <Text style={styles.detalle}>
                  Referencia de tabla para {equipamiento.pesoReferencia} kg
                </Text>
              </>
            ) : (
              <Text style={styles.pendiente}>
                Sin información para este peso
              </Text>
            )}
          </View>
        </View>

        <View style={styles.tarjeta}>
          <Text style={styles.numero}>4</Text>

          <View style={styles.informacion}>
            <Text style={styles.nombre}>
              Hoja de laringoscopio
            </Text>

            {equipamiento ? (
              <>
                <Text style={styles.dato}>
                  Hoja: {equipamiento.hojaLaringoscopio}
                </Text>

                <Text style={styles.detalle}>
                  Referencia de tabla para {equipamiento.pesoReferencia} kg
                </Text>
              </>
            ) : (
              <Text style={styles.pendiente}>
                Sin información para este peso
              </Text>
            )}
          </View>
        </View>

        <View style={styles.tarjeta}>
          <Text style={styles.numero}>5</Text>

          <View style={styles.informacion}>
            <Text style={styles.nombre}>
              Desfibrilación
            </Text>
            
            <Text style={styles.dato}>
              2 J/kg: {desfibrilacion.dosis2JouleKg} J
            </Text>

            <Text style={styles.dato}>
              4 J/kg: {desfibrilacion.dosis4JouleKg} J
            </Text>

            <Text style={styles.detalle}>
              Valores Calculados según peso
            </Text>
          </View>
        </View>

        <Pressable
          style={styles.botonEquipamiento}
          onPress={() =>
            router.push({
              pathname: '/equipamiento',
              params: {
                peso: peso.toString(),
                origenPeso: origenPeso,
              },
            })
          }
        >
          <Text style={styles.textoEquipamiento}>
            VER EQUIPAMIENTO COMPLETO
          </Text>
        </Pressable>

        <Pressable
          style={styles.botonMedicamentos}
          onPress={() =>
            router.push({
              pathname: '/medicamentos',
              params: {
                peso: peso.toString(),
                origenPeso: origenPeso,
              },
            })
          }
        >
          <Text style={styles.textoMedicamentos}>
            VER MEDICAMENTOS
          </Text>
        </Pressable>

        <Pressable
          style={styles.botonInfusiones}
          onPress={() =>
            router.push({
              pathname: '/infusiones',
              params: {
                peso: peso.toString(),
                origenPeso: origenPeso,
              },
            })
          }
        >
          <Text
            style={styles.textoInfusiones}
          >
            VER INFUSIONES CONTINUAS
          </Text>
        </Pressable>

        <Pressable
          style={styles.botonVolver}
          onPress={() => router.back()}
        >
          <Text style={styles.textoVolver}>
            CAMBIAR PESO
          </Text>
        </Pressable>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  advertenciaPesoEstimado: {
    backgroundColor: '#FFF3CD',
    borderRadius: 12,
    padding: 16,
    marginTop: 14,
  },

  advertenciaPesoTitulo: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 5,
  },

  advertenciaPesoTexto: {
    fontSize: 14,
    lineHeight: 20,
    color: '#555555',
  },

  botonInfusiones: {
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1565C0',
    borderRadius: 12,
    paddingVertical: 15,
  },

  textoInfusiones: {
    color: '#1565C0',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 16,
  },

  botonMedicamentos: {
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1565C0',
    borderRadius: 12,
    paddingVertical: 15,
  },

  textoMedicamentos: {
    color: '#1565C0',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 16,
  },

  botonEquipamiento: {
    marginTop: 24,
    backgroundColor: '#1565C0',
    borderRadius: 12,
    paddingVertical: 15,
  },

  textoEquipamiento: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 16,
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

  pesoContainer: {
    backgroundColor: '#FFFFFF',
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

  seccionTitulo: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },

  tarjeta: {
    backgroundColor: '#FFFFFF',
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

  pendiente: {
    marginTop: 4,
    fontSize: 14,
    color: '#777777',
  },

  botonVolver: {
    marginTop: 24,
    borderWidth: 1,
    borderColor: '#1565C0',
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