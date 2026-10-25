import {
  router,
} from 'expo-router';

import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

// ==================================================
// PANTALLA DE SEGURIDAD
// ==================================================

export default function PesoInvalidoScreen() {

  return (
    <SafeAreaView
      style={
        styles.container
      }
    >

      <View
        style={
          styles.contenido
        }
      >

        <Text
          style={
            styles.titulo
          }
        >
          Peso no válido
        </Text>

        <Text
          style={
            styles.texto
          }
        >
          No fue posible obtener un peso
          válido para realizar los
          cálculos.
        </Text>

        <Text
          style={
            styles.texto
          }
        >
          Por seguridad, no se mostrarán
          dosis ni valores clínicos.
        </Text>

        <Pressable
          style={
            styles.boton
          }
          onPress={() =>
            router.replace(
              '/'
            )
          }
        >

          <Text
            style={
              styles.botonTexto
            }
          >
            VOLVER AL INICIO
          </Text>

        </Pressable>

      </View>

    </SafeAreaView>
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
      flex: 1,
      justifyContent:
        'center',
      padding: 24,
    },

    titulo: {
      fontSize: 26,
      fontWeight: '700',
      marginBottom: 12,
      color: '#842029',
    },

    texto: {
      fontSize: 15,
      lineHeight: 22,
      color: '#555555',
      marginBottom: 8,
    },

    boton: {
      backgroundColor:
        '#1565C0',
      borderRadius: 12,
      paddingVertical: 15,
      marginTop: 20,
    },

    botonTexto: {
      color: '#FFFFFF',
      textAlign: 'center',
      fontWeight: '700',
      fontSize: 16,
    },
  });