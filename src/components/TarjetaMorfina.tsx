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
  calcularMorfina,
  type GrupoEdadMorfina,
} from '../domain/medications/morphineRules';

interface Props {
  pesoKg: number;
}

interface OpcionEdad {
  valor: GrupoEdadMorfina;
  titulo: string;
  subtitulo: string;
}

const OPCIONES_EDAD: OpcionEdad[] = [
  {
    valor: 'menor-1-mes',
    titulo: '< 1 mes',
    subtitulo: 'Recién nacido',
  },
  {
    valor: '1-12-meses',
    titulo: '1–12 meses',
    subtitulo: 'Lactante',
  },
  {
    valor: 'mayor-12-meses',
    titulo: '> 12 meses',
    subtitulo: 'Niño',
  },
];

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

export function TarjetaMorfina({
  pesoKg,
}: Props) {

  const [
    grupoEdad,
    setGrupoEdad,
  ] =
    useState<GrupoEdadMorfina | null>(
      null
    );

  const resultado =
    grupoEdad
      ? calcularMorfina(
          pesoKg,
          grupoEdad
        )
      : null;

  return (
    <View style={styles.tarjeta}>

      <View style={styles.encabezado}>
        <Text style={styles.nombre}>
          Morfina
        </Text>

        <Text style={styles.indicacion}>
          Analgesia de dolor agudo moderado a severo
        </Text>
      </View>

      <View style={styles.alertaEdad}>
        <Text style={styles.alertaEdadTitulo}>
          SELECCIONAR EDAD
        </Text>

        <Text style={styles.alertaEdadTexto}>
          La dosis IV de morfina cambia según la edad del paciente.
        </Text>
      </View>

      <View style={styles.opcionesEdad}>

        {OPCIONES_EDAD.map(
          (
            opcion
          ) => {

            const seleccionada =
              grupoEdad ===
              opcion.valor;

            return (
              <Pressable
                key={
                  opcion.valor
                }
                accessibilityRole="button"
                onPress={() =>
                  setGrupoEdad(
                    opcion.valor
                  )
                }
                style={[
                  styles.botonEdad,
                  seleccionada &&
                    styles.botonEdadSeleccionado,
                ]}
              >
                <Text
                  style={[
                    styles.botonEdadTitulo,
                    seleccionada &&
                      styles.botonEdadTituloSeleccionado,
                  ]}
                >
                  {opcion.titulo}
                </Text>

                <Text
                  style={[
                    styles.botonEdadSubtitulo,
                    seleccionada &&
                      styles.botonEdadSubtituloSeleccionado,
                  ]}
                >
                  {opcion.subtitulo}
                </Text>
              </Pressable>
            );
          }
        )}

      </View>

      {!resultado && (
        <View style={styles.pendiente}>
          <Text style={styles.pendienteTexto}>
            Selecciona la edad antes de utilizar la dosis.
          </Text>
        </View>
      )}

      {resultado && (
        <>

          <View style={styles.resultados}>

            <View style={styles.resultadoBloque}>
              <Text style={styles.etiqueta}>
                DOSIS CALCULADA
              </Text>

              <Text style={styles.valorPrincipal}>
                {formatearNumero(
                  resultado.dosisFinalMg
                )}{' '}
                mg
              </Text>
            </View>

            <View style={styles.resultadoBloque}>
              <Text style={styles.etiqueta}>
                VOLUMEN
              </Text>

              <Text style={styles.valorPrincipal}>
                {formatearNumero(
                  resultado.volumenMl
                )}{' '}
                mL
              </Text>
            </View>

          </View>

          <View style={styles.datos}>

            <Text style={styles.dato}>
              Edad:{' '}
              <Text style={styles.datoDestacado}>
                {resultado.descripcionEdad}
              </Text>
            </Text>

            <Text style={styles.dato}>
              Dosis:{' '}
              <Text style={styles.datoDestacado}>
                {formatearNumero(
                  resultado.dosisMgKg,
                  3
                )}{' '}
                mg/kg IV
              </Text>
            </Text>

            {resultado.dosisMaximaMg !==
              undefined && (
              <Text style={styles.dato}>
                Máximo:{' '}
                <Text style={styles.datoDestacado}>
                  {formatearNumero(
                    resultado.dosisMaximaMg
                  )}{' '}
                  mg
                </Text>
              </Text>
            )}

            <Text style={styles.dato}>
              Concentración de referencia:{' '}
              <Text style={styles.datoDestacado}>
                {formatearNumero(
                  resultado.concentracionMgMl
                )}{' '}
                mg/mL
              </Text>
            </Text>

            <Text style={styles.dato}>
              Preparación:{' '}
              <Text style={styles.datoDestacado}>
                {resultado.preparacion}
              </Text>
            </Text>

          </View>

          <View style={styles.monitorizacion}>
            <Text style={styles.monitorizacionTitulo}>
              MONITORIZACIÓN
            </Text>

            <Text style={styles.monitorizacionTexto}>
              {resultado.monitorizacion}
            </Text>
          </View>

          <View style={styles.advertencia}>
            <Text style={styles.advertenciaTitulo}>
              ⚠ PRECAUCIÓN
            </Text>

            <Text style={styles.advertenciaTexto}>
              {resultado.advertencia}
            </Text>
          </View>

          <View style={styles.fuente}>
            <Text style={styles.fuenteTexto}>
              Fuente de dosis: guía pediátrica RCH.
              Preparación 1 mg/mL conservada como referencia institucional.
            </Text>
          </View>

        </>
      )}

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

    encabezado: {
      marginBottom: 8,
    },

    nombre: {
      fontSize: 17,
      fontWeight: '800',
      color: '#17202A',
    },

    indicacion: {
      alignSelf: 'flex-start',
      marginTop: 5,
      fontSize: 9,
      lineHeight: 13,
      fontWeight: '800',
      color: '#1565C0',
      backgroundColor:
        '#E6F0FA',
      borderRadius: 20,
      paddingHorizontal: 8,
      paddingVertical: 4,
    },

    alertaEdad: {
      backgroundColor:
        '#FFF8E7',
      borderRadius: 9,
      padding: 9,
      marginBottom: 9,
      borderLeftWidth: 3,
      borderLeftColor:
        '#D8A600',
    },

    alertaEdadTitulo: {
      fontSize: 9,
      fontWeight: '800',
      color: '#7A5700',
      marginBottom: 2,
      letterSpacing: 0.4,
    },

    alertaEdadTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#7A5700',
    },

    opcionesEdad: {
      flexDirection: 'row',
      gap: 6,
      marginBottom: 10,
    },

    botonEdad: {
      flex: 1,
      minHeight: 48,
      paddingVertical: 8,
      paddingHorizontal: 4,
      borderRadius: 9,
      borderWidth: 1,
      borderColor:
        '#D2DCE6',
      backgroundColor:
        '#F8FAFC',
      alignItems: 'center',
      justifyContent: 'center',
    },

    botonEdadSeleccionado: {
      borderColor:
        '#1565C0',
      backgroundColor:
        '#EDF5FC',
    },

    botonEdadTitulo: {
      fontSize: 10,
      fontWeight: '800',
      color: '#344054',
    },

    botonEdadTituloSeleccionado: {
      color:
        '#0F4C81',
    },

    botonEdadSubtitulo: {
      marginTop: 2,
      fontSize: 8,
      color: '#8A939D',
    },

    botonEdadSubtituloSeleccionado: {
      color:
        '#59636E',
      fontWeight: '700',
    },

    pendiente: {
      padding: 9,
      borderRadius: 9,
      backgroundColor:
        '#F8FAFC',
      borderLeftWidth: 3,
      borderLeftColor:
        '#9EBAD3',
    },

    pendienteTexto: {
      textAlign: 'center',
      fontSize: 10,
      lineHeight: 15,
      color: '#667085',
    },

    resultados: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 10,
    },

    resultadoBloque: {
      flex: 1,
      backgroundColor:
        '#EDF5FC',
      borderRadius: 10,
      padding: 9,
      borderLeftWidth: 3,
      borderLeftColor:
        '#1565C0',
    },

    etiqueta: {
      fontSize: 8,
      fontWeight: '800',
      color: '#667085',
      marginBottom: 2,
      letterSpacing: 0.4,
    },

    valorPrincipal: {
      fontSize: 20,
      lineHeight: 24,
      fontWeight: '800',
      color: '#0F4C81',
    },

    datos: {
      gap: 3,
      marginBottom: 9,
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

    monitorizacion: {
      backgroundColor:
        '#F1F8F4',
      borderRadius: 9,
      padding: 9,
      marginBottom: 8,
      borderLeftWidth: 3,
      borderLeftColor:
        '#4A956C',
    },

    monitorizacionTitulo: {
      fontSize: 9,
      fontWeight: '800',
      color: '#246B45',
      marginBottom: 2,
      letterSpacing: 0.4,
    },

    monitorizacionTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#2F5D46',
    },

    advertencia: {
      backgroundColor:
        '#FFF1F0',
      borderRadius: 9,
      padding: 9,
      borderLeftWidth: 3,
      borderLeftColor:
        '#B42318',
    },

    advertenciaTitulo: {
      fontSize: 9,
      fontWeight: '800',
      color: '#9A2C25',
      marginBottom: 2,
      letterSpacing: 0.4,
    },

    advertenciaTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#9A2C25',
    },

    fuente: {
      marginTop: 8,
      backgroundColor:
        '#F8FAFC',
      borderRadius: 8,
      padding: 8,
    },

    fuenteTexto: {
      fontSize: 9,
      lineHeight: 14,
      color: '#8A939D',
    },
  });
