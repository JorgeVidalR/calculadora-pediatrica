import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { validarPeso } from '../domain/patient/weight';

import {
  ConsultaReciente,
  eliminarHistorial,
  guardarConsulta,
  obtenerUltimasConsultas,
} from '../data/history/historyRepository';



export default function InicioScreen() {
  // Peso escrito por el usuario.
  const [peso, setPeso] = useState('');

  // Base de datos SQLite.
  const db = useSQLiteContext();

  // Últimas consultas realizadas.
  const [historial, setHistorial] =
    useState<ConsultaReciente[]>([]);

  // --------------------------------------------------------
  // CARGAR HISTORIAL
  // --------------------------------------------------------

  const cargarHistorial = useCallback(async () => {
    try {
      const consultas =
        await obtenerUltimasConsultas(db);

      setHistorial(consultas);
    } catch (error) {
      console.error(
        'Error cargando historial:',
        error
      );
    }
  }, [db]);

  // Se ejecuta cuando se abre la pantalla.
  useEffect(() => {
    void cargarHistorial();
  }, [cargarHistorial]);

  // --------------------------------------------------------
  // IR A REANIMACIÓN
  // --------------------------------------------------------

  const irAReanimacion = async (
    pesoNumero: number
  ) => {
    try {
      // Guarda la consulta en SQLite.
      await guardarConsulta(
        db,
        pesoNumero,
        'medido'  
      );

      // Actualiza la lista de consultas recientes.
      await cargarHistorial();
    } catch (error) {
      // Si el historial falla, la calculadora igual continúa.
      console.error(
        'No se pudo guardar la consulta:',
        error
      );
    }

    router.push({
      pathname: '/reanimacion',
      params: {
        peso: pesoNumero.toString(),
        origenPeso: 'medido',
      },
    });
  };

  // --------------------------------------------------------
  // ABRIR CONSULTA DESDE HISTORIAL
  // --------------------------------------------------------

  const abrirConsultaHistorial = (
    consulta: ConsultaReciente
  ) => {
    router.push({
      pathname: '/reanimacion',
      params: {
        peso: consulta.pesoKg.toString(),
        origenPeso: consulta.origenPeso,
      },
    });
  };

  const confirmarEliminarHistorial = () => {
    Alert.alert(
      'Borrar historial',
      '¿Desea eliminar todas las consultas recientes?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Borrar',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarHistorial(db);
              await cargarHistorial();
            } catch (error) {
              console.error(
                'No se pudo borrar el historial:',
                error
              );
            }
          },
        },
      ]
    );
  };



  // --------------------------------------------------------
  // VALIDAR PESO Y CONTINUAR
  // --------------------------------------------------------

  const continuar = () => {
    const resultado = validarPeso(peso);

    if (!resultado.valido) {
      Alert.alert(
        'Peso inválido',
        resultado.mensaje ??
          'Ingrese un peso válido.'
      );

      return;
    }

    const pesoNumero = resultado.pesoKg!;

    // Sobre 30 kg mostramos advertencia,
    // pero permitimos continuar.
    if (resultado.requiereConfirmacion) {
      Alert.alert(
        'Peso superior al rango habitual',
        'El peso ingresado es de ' +
          pesoNumero +
          ' kg y supera los 30 kg definidos como rango pediátrico habitual. Verifique el dato antes de continuar.',
        [
          {
            text: 'Cancelar',
            style: 'cancel',
          },
          {
            text: 'Continuar',
            onPress: () => {
              void irAReanimacion(
                pesoNumero
              );
            },
          },
        ]
      );

      return;
    }

    void irAReanimacion(
      pesoNumero
    );
  };

  // --------------------------------------------------------
  // INTERFAZ
  // --------------------------------------------------------

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={
          styles.contenido
        }
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.titulo}>
          Calculadora Pediátrica
        </Text>

        <Text style={styles.subtitulo}>
          Ingrese el peso del paciente
        </Text>

        <View style={styles.filaPeso}>
          <TextInput
            style={styles.input}
            value={peso}
            onChangeText={setPeso}
            placeholder="Ej: 12.5"
            keyboardType="decimal-pad"
          />

          <Text style={styles.unidad}>
            kg
          </Text>
        </View>

        <Pressable
          style={styles.boton}
          onPress={continuar}
        >
          <Text style={styles.textoBoton}>
            CONTINUAR
          </Text>
        </Pressable>
        <Pressable
          style={styles.botonPesoDesconocido}
          onPress={() =>
            router.push('/estimar-peso')
          }
        >
          <Text
            style={styles.textoPesoDesconocido}
          >
            NO CONOZCO EL PESO
          </Text>
        </Pressable>

        {/* HISTORIAL */}

        {historial.length > 0 && (
          <View
            style={
              styles.historialContainer
            }
          >
            <Text
              style={
                styles.historialTitulo
              }
            >
              Consultas recientes
            </Text>

            <Text
              style={
                styles.historialDescripcion
              }
            >
              Últimas consultas realizadas
            </Text>

            <Pressable
              style={styles.botonBorrarHistorial}
              onPress={confirmarEliminarHistorial}
            >
              <Text style={styles.textoBorrarHistorial}>
                BORRAR HISTORIAL
              </Text>
            </Pressable>

            {historial.map(
              (consulta) => (
                <Pressable
                  key={consulta.id}
                  style={styles.consulta}
                  onPress={() =>
                    abrirConsultaHistorial(
                      consulta
                    )
                  }
                >
                  <View
                    style={
                      styles.consultaInformacion
                    }
                  >
                    <Text
                      style={
                        styles.consultaPeso
                      }
                    >
                      {consulta.pesoKg} kg
                    </Text>

                    <Text
                      style={
                        consulta.origenPeso ===
                        'estimado'
                          ? styles.consultaOrigenEstimado
                          : styles.consultaOrigen
                      }
                    >
                      {consulta.origenPeso ===
                        'estimado'
                          ? '⚠ Peso estimado'
                          : 'Peso medido'}
                    </Text>

                    <Text
                      style={
                        styles.consultaFecha
                      }
                    >
                      {new Date(
                        consulta.fecha
                      ).toLocaleString()}
                    </Text>
                  </View>

                  <Text
                    style={
                      styles.consultaAbrir
                    }
                  >
                    Abrir
                  </Text>
                </Pressable>
              )
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// --------------------------------------------------------
// ESTILOS
// --------------------------------------------------------

const styles = StyleSheet.create({

  botonPesoDesconocido: {
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1565C0',
    borderRadius: 12,
    paddingVertical: 15,
  },

  textoPesoDesconocido: {
    color: '#1565C0',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 16,
  },

  botonBorrarHistorial: {
    alignSelf: 'flex-start',
    marginBottom: 16,
  },

  textoBorrarHistorial: {
    fontSize: 14,
    fontWeight: '700',
    color: '#B00020',
  },

  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },

  contenido: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 80,
    paddingBottom: 40,
  },

  titulo: {
    fontSize: 30,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },

  subtitulo: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 32,
  },

  filaPeso: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },

  input: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#B8C0CC',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 20,
  },

  unidad: {
    fontSize: 20,
    fontWeight: '600',
    marginLeft: 12,
  },

  boton: {
    backgroundColor: '#1565C0',
    paddingVertical: 16,
    borderRadius: 12,
  },

  textoBoton: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },

  // HISTORIAL

  historialContainer: {
    marginTop: 36,
  },

  historialTitulo: {
    fontSize: 21,
    fontWeight: '700',
  },

  historialDescripcion: {
    fontSize: 14,
    color: '#666666',
    marginTop: 4,
    marginBottom: 14,
  },

  consulta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,

    flexDirection: 'row',
    justifyContent:
      'space-between',
    alignItems: 'center',
  },

  consultaInformacion: {
    flex: 1,
  },

  consultaPeso: {
    fontSize: 19,
    fontWeight: '700',
  },

  consultaOrigen: {
    fontSize: 12,
    color: '#666666',
    marginTop: 3,
  },

  consultaOrigenEstimado: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8A6500',
    marginTop: 3,
  },

  consultaFecha: {
    fontSize: 13,
    color: '#666666',
    marginTop: 4,
  },

  consultaAbrir: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1565C0',
    marginLeft: 15,
  },
});