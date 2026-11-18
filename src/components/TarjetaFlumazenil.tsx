import React, {
  useState,
} from 'react';

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  calcularFlumazenil,
} from '../domain/medications/flumazenilRules';

interface Props {
  pesoKg: number;
}

function formatearNumero(
  valor: number,
  decimales = 2
): string {
  return valor
    .toFixed(decimales)
    .replace(
      '.',
      ','
    );
}

export function TarjetaFlumazenil({
  pesoKg,
}: Props) {

  const [
    referenciaAbierta,
    setReferenciaAbierta,
  ] =
    useState(
      false
    );

  const resultado =
    calcularFlumazenil(
      pesoKg
    );

  const dosis =
    resultado
      .dosisPorAdministracion;

  return (
    <View style={styles.tarjeta}>

      <Text style={styles.nombre}>
        Flumazenil
      </Text>

      <Text style={styles.indicacion}>
        REVERSIÓN DE SEDACIÓN POR BENZODIAZEPINAS
      </Text>

      <View style={styles.alertaEdad}>

        <Text style={styles.alertaEdadTitulo}>
          ⚠ VERIFICAR EDAD
        </Text>

        <Text style={styles.alertaEdadTexto}>
          Uso pediátrico establecido para
          pacientes mayores de 1 año.
        </Text>

      </View>

      <Text style={styles.dosisEtiqueta}>
        DOSIS POR ADMINISTRACIÓN
      </Text>

      <Text style={styles.dosisPrincipal}>
        {formatearNumero(
          dosis.dosisFinalMg
        )}{' '}
        mg
      </Text>

      {
        dosis.limitadaPorMaximo &&
        (
          <Text style={styles.maximoAplicado}>
            Máximo por administración aplicado
          </Text>
        )
      }

      <View style={styles.volumenContainer}>

        <Text style={styles.volumenEtiqueta}>
          VOLUMEN
        </Text>

        <Text style={styles.volumen}>
          {formatearNumero(
            dosis.volumenMl
          )}{' '}
          mL
        </Text>

      </View>

      <View style={styles.datos}>

        <Text style={styles.dato}>
          Dosis:{' '}
          <Text style={styles.datoDestacado}>
            0,01 mg/kg IV
          </Text>
        </Text>

        <Text style={styles.dato}>
          Máximo por administración:{' '}
          <Text style={styles.datoDestacado}>
            0,2 mg
          </Text>
        </Text>

        <Text style={styles.dato}>
          Concentración:{' '}
          <Text style={styles.datoDestacado}>
            {formatearNumero(
              resultado.concentracionMgMl,
              1
            )}{' '}
            mg/mL
          </Text>
        </Text>

      </View>

      <View style={styles.secuencia}>

        <Text style={styles.secuenciaTitulo}>
          ADMINISTRACIÓN
        </Text>

        <Text style={styles.secuenciaTexto}>
          Administrar IV durante 15 segundos.
        </Text>

        <Text style={styles.secuenciaTexto}>
          Si la respuesta es insuficiente,
          puede repetirse según respuesta clínica.
        </Text>

        <Text style={styles.secuenciaDestacado}>
          Hasta {
            resultado.maximoAdministraciones
          } administraciones
        </Text>

      </View>

      <View style={styles.maximoTotal}>

        <Text style={styles.maximoTotalTitulo}>
          MÁXIMO TOTAL
        </Text>

        <Text style={styles.maximoTotalValor}>
          {formatearNumero(
            resultado.dosisMaximaTotalMg
          )}{' '}
          mg
        </Text>

        <Text style={styles.maximoTotalDetalle}>
          0,05 mg/kg o 1 mg,
          lo que sea menor
        </Text>

      </View>

      <View style={styles.advertencia}>

        <Text style={styles.advertenciaTitulo}>
          ⚠ RIESGO DE CONVULSIONES
        </Text>

        <Text style={styles.advertenciaTexto}>
          No utilizar de forma indiscriminada
          ante sospecha de intoxicación por
          benzodiacepinas.
        </Text>

        <Text style={styles.advertenciaTexto}>
          Evitar cuando la benzodiacepina fue
          utilizada para controlar una condición
          potencialmente mortal, como status
          epiléptico, o ante intoxicación grave
          por antidepresivos cíclicos.
        </Text>

      </View>

      <Pressable
        style={styles.botonReferencia}
        onPress={() =>
          setReferenciaAbierta(
            !referenciaAbierta
          )
        }
      >

        <Text style={styles.botonReferenciaTexto}>
          {
            referenciaAbierta
              ? 'OCULTAR REFERENCIA'
              : 'VER REFERENCIA'
          }
        </Text>

      </Pressable>

      {
        referenciaAbierta &&
        (
          <View style={styles.referencia}>

            <Text style={styles.referenciaTexto}>
              Para reversión de sedación
              consciente inducida por
              benzodiacepinas en pacientes
              pediátricos mayores de 1 año:
              0,01 mg/kg IV, máximo 0,2 mg
              por administración. Puede
              administrarse una dosis inicial
              y hasta cuatro dosis adicionales,
              con máximo total de 0,05 mg/kg
              o 1 mg, lo que sea menor.
            </Text>

            <Text style={styles.fuente}>
              Fuente: DailyMed / FDA
            </Text>

          </View>
        )
      }

    </View>
  );
}

const styles =
  StyleSheet.create({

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

    nombre: {
      fontSize: 17,
      fontWeight: '800',
      color: '#17202A',
    },

    indicacion: {
      alignSelf: 'flex-start',
      fontSize: 9,
      fontWeight: '800',
      color: '#1565C0',
      backgroundColor:
        '#E6F0FA',
      borderRadius: 20,
      paddingHorizontal: 8,
      paddingVertical: 4,
      marginTop: 5,
      marginBottom: 8,
      letterSpacing: 0.2,
    },

    alertaEdad: {
      backgroundColor:
        '#FFF8E7',
      borderRadius: 9,
      padding: 9,
      marginBottom: 10,
      borderLeftWidth: 3,
      borderLeftColor:
        '#D8A600',
    },

    alertaEdadTitulo: {
      fontSize: 10,
      fontWeight: '800',
      color: '#7A5700',
    },

    alertaEdadTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#7A5700',
      marginTop: 2,
    },

    dosisEtiqueta: {
      fontSize: 9,
      fontWeight: '800',
      color: '#667085',
      letterSpacing: 0.5,
    },

    dosisPrincipal: {
      fontSize: 24,
      lineHeight: 28,
      fontWeight: '800',
      color: '#0F4C81',
      marginTop: 2,
    },

    maximoAplicado: {
      alignSelf: 'flex-start',
      fontSize: 9,
      fontWeight: '800',
      color: '#7A5700',
      backgroundColor:
        '#FFF1C7',
      borderRadius: 20,
      paddingHorizontal: 7,
      paddingVertical: 3,
      marginTop: 5,
    },

    volumenContainer: {
      backgroundColor:
        '#EDF5FC',
      borderRadius: 10,
      padding: 9,
      marginTop: 9,
      borderLeftWidth: 3,
      borderLeftColor:
        '#1565C0',
    },

    volumenEtiqueta: {
      fontSize: 9,
      fontWeight: '800',
      color: '#667085',
      letterSpacing: 0.5,
    },

    volumen: {
      fontSize: 21,
      fontWeight: '800',
      color: '#0F4C81',
      marginTop: 1,
    },

    datos: {
      marginTop: 9,
      gap: 3,
    },

    dato: {
      fontSize: 10,
      lineHeight: 15,
      color: '#667085',
    },

    datoDestacado: {
      fontWeight: '800',
      color: '#344054',
    },

    secuencia: {
      backgroundColor:
        '#F8FAFC',
      borderRadius: 9,
      padding: 9,
      marginTop: 10,
      borderLeftWidth: 3,
      borderLeftColor:
        '#9EBAD3',
    },

    secuenciaTitulo: {
      fontSize: 9,
      fontWeight: '800',
      color: '#0F4C81',
      marginBottom: 3,
      letterSpacing: 0.4,
    },

    secuenciaTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#59636E',
      marginTop: 2,
    },

    secuenciaDestacado: {
      fontSize: 10,
      fontWeight: '800',
      color: '#344054',
      marginTop: 5,
    },

    maximoTotal: {
      backgroundColor:
        '#F1F8F4',
      borderRadius: 9,
      padding: 9,
      marginTop: 9,
      borderLeftWidth: 3,
      borderLeftColor:
        '#4A956C',
    },

    maximoTotalTitulo: {
      fontSize: 9,
      fontWeight: '800',
      color: '#246B45',
      letterSpacing: 0.4,
    },

    maximoTotalValor: {
      fontSize: 19,
      fontWeight: '800',
      color: '#246B45',
      marginTop: 2,
    },

    maximoTotalDetalle: {
      fontSize: 9,
      lineHeight: 14,
      color: '#2F5D46',
      marginTop: 2,
    },

    advertencia: {
      backgroundColor:
        '#FFF1F0',
      borderRadius: 9,
      padding: 9,
      marginTop: 9,
      borderLeftWidth: 3,
      borderLeftColor:
        '#B42318',
    },

    advertenciaTitulo: {
      fontSize: 10,
      fontWeight: '800',
      color: '#9A2C25',
    },

    advertenciaTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#9A2C25',
      marginTop: 3,
    },

    botonReferencia: {
      alignSelf: 'flex-start',
      marginTop: 9,
      paddingVertical: 6,
      paddingHorizontal: 9,
      borderRadius: 8,
      borderWidth: 1,
      borderColor:
        '#BFD3E5',
      backgroundColor:
        '#F4F9FE',
    },

    botonReferenciaTexto: {
      fontSize: 9,
      fontWeight: '800',
      color: '#0F4C81',
    },

    referencia: {
      backgroundColor:
        '#F8FAFC',
      borderRadius: 8,
      padding: 9,
      marginTop: 8,
    },

    referenciaTexto: {
      fontSize: 9,
      lineHeight: 14,
      color: '#59636E',
    },

    fuente: {
      fontSize: 9,
      fontWeight: '600',
      color: '#8A939D',
      marginTop: 6,
    },

  });
