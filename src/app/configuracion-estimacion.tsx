import { router } from 'expo-router';

import { useState } from 'react';

import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  File,
} from 'expo-file-system';

import {
  leerPerfilDesdeExcel,
} from '@/domain/patient/weightEstimationExcel';

import {
  crearPerfilHospital,
} from '@/domain/patient/weightEstimationProfile';

import type {
  TablasPerfilHospital,
} from '@/domain/patient/weightEstimationProfile';

import {
  eliminarPerfilHospitalActivo,
  existePerfilHospitalActivo,
  guardarPerfilHospitalActivo,
  obtenerFuenteEstimacionActiva,
  obtenerPerfilHospitalActivo,
  usarFuenteHospital,
  usarFuenteOMS,
} from '@/domain/patient/weightEstimationSettings';


// ==================================================
// TIPOS
// ==================================================

type FuentePantalla =
  | 'oms'
  | 'institucional';


// ==================================================
// PANTALLA
// ==================================================

export default function ConfiguracionEstimacionScreen() {

  // ==================================================
  // FUENTE ACTIVA
  // ==================================================

  const [
    fuenteActiva,
    setFuenteActiva,
  ] =
    useState<FuentePantalla>(
      () =>
        obtenerFuenteEstimacionActiva() ===
        'hospital'
          ? 'institucional'
          : 'oms'
    );


  // ==================================================
  // ARCHIVO
  // ==================================================

  const [
    nombreArchivo,
    setNombreArchivo,
  ] =
    useState<string | null>(
      null
    );


  // ==================================================
  // TABLAS
  // ==================================================

  const [
    tablas,
    setTablas,
  ] =
    useState<
      TablasPerfilHospital | null
    >(
      () =>
        obtenerPerfilHospitalActivo()
          ?.tablas ??
        null
    );


  // ==================================================
  // ERRORES
  // ==================================================

  const [
    errores,
    setErrores,
  ] =
    useState<string[]>(
      []
    );


  // ==================================================
  // CARGANDO
  // ==================================================

  const [
    cargando,
    setCargando,
  ] =
    useState(
      false
    );


  // ==================================================
  // DISPONIBILIDAD
  // ==================================================

  const fuenteInstitucionalDisponible =
    tablas !== null &&
    existePerfilHospitalActivo();


  // ==================================================
  // SELECCIONAR FUENTE
  // ==================================================

  const seleccionarFuente =
    (
      fuente:
        FuentePantalla
    ) => {

      // ------------------------------------------
      // OMS
      // ------------------------------------------

      if (
        fuente ===
        'oms'
      ) {

        usarFuenteOMS();

        setFuenteActiva(
          'oms'
        );

        return;
      }


      // ------------------------------------------
      // HOSPITAL
      // ------------------------------------------

      const activado =
        usarFuenteHospital();

      if (
        !activado
      ) {
        return;
      }

      setFuenteActiva(
        'institucional'
      );
    };


  // ==================================================
  // SELECCIONAR EXCEL
  // ==================================================

  const seleccionarExcel =
    async () => {

      try {

        setErrores(
          []
        );

        setCargando(
          true
        );


        // ==========================================
        // SELECTOR NATIVO
        // ==========================================

        const resultado =
          await File
            .pickFileAsync({

              multipleFiles:
                false,

              mimeTypes: [
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'application/vnd.ms-excel',
                'application/octet-stream',
              ],
            });


        // ------------------------------------------
        // CANCELADO
        // ------------------------------------------

        if (
          resultado.canceled
        ) {
          return;
        }


        // ------------------------------------------
        // ARCHIVO
        // ------------------------------------------

        const archivo =
          resultado.result;

        if (
          !archivo
        ) {

          setErrores([
            'No fue posible obtener el archivo seleccionado.',
          ]);

          return;
        }


        // ------------------------------------------
        // NOMBRE
        // ------------------------------------------

        const nombre =
          archivo.name ||
          'archivo.xlsx';

        setNombreArchivo(
          nombre
        );


        // ==========================================
        // VALIDAR TIPO
        // ==========================================

        const nombreMinuscula =
          nombre.toLowerCase();

        const tipoMime =
          archivo.type
            ?.toLowerCase() ??
          '';

        const pareceExcel =
          nombreMinuscula.endsWith(
            '.xlsx'
          ) ||
          nombreMinuscula.endsWith(
            '.xls'
          ) ||
          tipoMime ===
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
          tipoMime ===
            'application/vnd.ms-excel' ||
          tipoMime ===
            'application/octet-stream';


        if (
          !pareceExcel
        ) {

          setErrores([
            'El archivo seleccionado no fue reconocido como un archivo Excel.',
          ]);

          return;
        }


        // ==========================================
        // LEER COMO BASE64
        // ==========================================

        const datosBase64 =
          await archivo
            .base64();


        if (
          !datosBase64 ||
          datosBase64.length ===
            0
        ) {

          throw new Error(
            'El archivo seleccionado está vacío o no pudo ser leído.'
          );
        }


        // ==========================================
        // INTERPRETAR EXCEL
        // ==========================================

        const lectura =
          leerPerfilDesdeExcel({
            base64:
              datosBase64,
          });


        // ------------------------------------------
        // EXCEL INVÁLIDO
        // ------------------------------------------

        if (
          !lectura.valido
        ) {

          setErrores(
            lectura.errores
          );

          return;
        }


        // ==========================================
        // CREAR PERFIL HOSPITAL
        // ==========================================

        const resultadoPerfil =
          crearPerfilHospital({

            id:
              'hospital-regional-rancagua-demo',

            nombre:
              'Hospital Regional Rancagua — DEMO',

            descripcion:
              'Fuente institucional simulada para demostración del prototipo de estimación pediátrica.',

            fuente:
              'Hospital Regional Rancagua — DEMO',

            version:
              'Fuente simulada académica',

            fechaImportacion:
              new Date()
                .toISOString(),

            tablas:
              lectura.tablas,
          });


        // ------------------------------------------
        // PERFIL INVÁLIDO
        // ------------------------------------------

        if (
          !resultadoPerfil.valido
        ) {

          setErrores(
            resultadoPerfil.errores
          );

          return;
        }


        // ==========================================
        // GUARDAR PERFIL GLOBAL
        // ==========================================

        guardarPerfilHospitalActivo(
          resultadoPerfil.perfil
        );


        // ------------------------------------------
        // ACTUALIZAR PANTALLA
        // ------------------------------------------

        setTablas(
          lectura.tablas
        );

        setErrores(
          []
        );

      } catch (error) {

        console.error(
          'Error importando fuente de estimación:',
          error
        );

        const mensajeError =
          error instanceof Error
            ? error.message
            : 'Error desconocido';

        setErrores([
          'No fue posible leer el archivo seleccionado.',
          `Detalle técnico: ${mensajeError}`,
        ]);

      } finally {

        setCargando(
          false
        );
      }
    };


  // ==================================================
  // ELIMINAR FUENTE INSTITUCIONAL
  // ==================================================

  const limpiarSeleccion =
    () => {

      eliminarPerfilHospitalActivo();

      setNombreArchivo(
        null
      );

      setTablas(
        null
      );

      setErrores(
        []
      );

      setFuenteActiva(
        'oms'
      );
    };


  // ==================================================
  // CONTADORES
  // ==================================================

  const totalPesoLongitud =
    tablas?.pesoLongitud
      .length ??
    0;

  const totalPesoEstatura =
    tablas?.pesoEstatura
      .length ??
    0;

  const totalImcEdad =
    tablas?.imcEdad
      .length ??
    0;

  const totalFilas =
    totalPesoLongitud +
    totalPesoEstatura +
    totalImcEdad;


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
            CONFIGURACIÓN
          </Text>

          <Text
            style={
              styles.titulo
            }
          >
            Estimación de peso
          </Text>

          <Text
            style={
              styles.subtitulo
            }
          >
            Selecciona la fuente utilizada para las estimaciones.
          </Text>
        </View>


        {/* ======================================== */}
        {/* FUENTE ACTIVA */}
        {/* ======================================== */}

        <View
          style={
            styles.tarjetaEstado
          }
        >

          <Text
            style={
              styles.estadoEtiqueta
            }
          >
            FUENTE ACTIVA
          </Text>

          <View
            style={
              styles.estadoFila
            }
          >

            <View
              style={
                styles.estadoIndicador
              }
            />

            <View
              style={
                styles.estadoInformacion
              }
            >

              <Text
                style={
                  styles.estadoNombre
                }
              >
                {
                  fuenteActiva ===
                    'oms'
                    ? 'OMS / WHO'
                    : 'Hospital Regional Rancagua — DEMO'
                }
              </Text>

              <Text
                style={
                  styles.estadoDetalle
                }
              >
                {
                  fuenteActiva ===
                    'oms'
                    ? 'OMS 2006 + OMS 2007'
                    : 'Fuente institucional simulada'
                }
              </Text>

            </View>

          </View>

          <Text
            style={
              styles.estadoNota
            }
          >
            Se utilizará en las próximas estimaciones.
          </Text>

        </View>


        {/* ======================================== */}
        {/* SELECCIÓN */}
        {/* ======================================== */}

        <View
          style={
            styles.tarjeta
          }
        >

          <Text
            style={
              styles.tarjetaTitulo
            }
          >
            Seleccionar fuente
          </Text>

          <Text
            style={
              styles.textoSecundario
            }
          >
            Selecciona la referencia activa.
          </Text>


          {/* -------------------------------------- */}
          {/* OMS */}
          {/* -------------------------------------- */}

          <Pressable
            style={[
              styles.opcionFuente,

              fuenteActiva ===
                'oms' &&
                styles.opcionFuenteActiva,
            ]}
            onPress={() =>
              seleccionarFuente(
                'oms'
              )
            }
          >

            <View
              style={[
                styles.radioExterior,

                fuenteActiva ===
                  'oms' &&
                  styles.radioExteriorActivo,
              ]}
            >

              {
                fuenteActiva ===
                  'oms' && (

                  <View
                    style={
                      styles.radioInterior
                    }
                  />
                )
              }

            </View>


            <View
              style={
                styles.opcionContenido
              }
            >

              <View
                style={
                  styles.opcionTituloFila
                }
              >

                <Text
                  style={
                    styles.opcionTitulo
                  }
                >
                  OMS / WHO
                </Text>

                <View
                  style={
                    styles.badgePredeterminado
                  }
                >
                  <Text
                    style={
                      styles.badgePredeterminadoTexto
                    }
                  >
                    PREDETERMINADA
                  </Text>
                </View>

              </View>

              <Text
                style={
                  styles.opcionDescripcion
                }
              >
                Referencias internacionales
                OMS 2006 y OMS 2007.
              </Text>

              <Text
                style={
                  styles.opcionDisponible
                }
              >
                ✓ Disponible
              </Text>

            </View>

          </Pressable>


          {/* -------------------------------------- */}
          {/* HOSPITAL */}
          {/* -------------------------------------- */}

          <Pressable
            style={[
              styles.opcionFuente,

              fuenteActiva ===
                'institucional' &&
                styles.opcionFuenteActiva,

              !fuenteInstitucionalDisponible &&
                styles.opcionFuenteDeshabilitada,
            ]}
            disabled={
              !fuenteInstitucionalDisponible
            }
            onPress={() =>
              seleccionarFuente(
                'institucional'
              )
            }
          >

            <View
              style={[
                styles.radioExterior,

                fuenteActiva ===
                  'institucional' &&
                  styles.radioExteriorActivo,

                !fuenteInstitucionalDisponible &&
                  styles.radioDeshabilitado,
              ]}
            >

              {
                fuenteActiva ===
                  'institucional' && (

                  <View
                    style={
                      styles.radioInterior
                    }
                  />
                )
              }

            </View>


            <View
              style={
                styles.opcionContenido
              }
            >

              <Text
                style={[
                  styles.opcionTitulo,

                  !fuenteInstitucionalDisponible &&
                    styles.textoDeshabilitado,
                ]}
              >
                Hospital Regional Rancagua — DEMO
              </Text>

              <Text
                style={[
                  styles.opcionDescripcion,

                  !fuenteInstitucionalDisponible &&
                    styles.textoDeshabilitado,
                ]}
              >
                Fuente institucional simulada para
                demostración del prototipo.
              </Text>

              {
                fuenteInstitucionalDisponible
                  ? (

                    <Text
                      style={
                        styles.opcionDisponible
                      }
                    >
                      ✓ Disponible para utilizar
                    </Text>

                  )
                  : (

                    <Text
                      style={
                        styles.opcionNoDisponible
                      }
                    >
                      Primero cargue un archivo válido
                    </Text>
                  )
              }

            </View>

          </Pressable>


          <View
            style={
              styles.ayudaCambio
            }
          >

            <Text
              style={
                styles.ayudaCambioTexto
              }
            >
              Puedes cambiar de fuente sin volver a importar el archivo.
            </Text>

          </View>

        </View>


        {/* ======================================== */}
        {/* FUENTE INSTITUCIONAL */}
        {/* ======================================== */}

        <View
          style={
            styles.tarjeta
          }
        >

          <Text
            style={
              styles.tarjetaTitulo
            }
          >
            Fuente institucional
          </Text>

          <Text
            style={
              styles.textoSecundario
            }
          >
            Importa el Excel que contiene las tablas institucionales.
          </Text>


          {/* -------------------------------------- */}
          {/* FORMATO */}
          {/* -------------------------------------- */}

          <View
            style={
              styles.formatoContainer
            }
          >

            <Text
              style={
                styles.formatoTitulo
              }
            >
              Formato requerido
            </Text>


            <View
              style={
                styles.formatoFila
              }
            >

              <Text
                style={
                  styles.formatoNombre
                }
              >
                peso_longitud
              </Text>

              <Text
                style={
                  styles.formatoDetalle
                }
              >
                sexo · longitud_cm · peso_kg
              </Text>

            </View>


            <View
              style={
                styles.formatoFila
              }
            >

              <Text
                style={
                  styles.formatoNombre
                }
              >
                peso_estatura
              </Text>

              <Text
                style={
                  styles.formatoDetalle
                }
              >
                sexo · estatura_cm · peso_kg
              </Text>

            </View>


            <View
              style={
                styles.formatoFila
              }
            >

              <Text
                style={
                  styles.formatoNombre
                }
              >
                imc_edad
              </Text>

              <Text
                style={
                  styles.formatoDetalle
                }
              >
                sexo · edad_meses · imc
              </Text>

            </View>

          </View>


          {/* -------------------------------------- */}
          {/* BOTÓN ARCHIVO */}
          {/* -------------------------------------- */}

          <Pressable
            style={[
              styles.botonImportar,

              cargando &&
                styles.botonDeshabilitado,
            ]}
            disabled={
              cargando
            }
            onPress={
              seleccionarExcel
            }
          >

            {
              cargando
                ? (

                  <View
                    style={
                      styles.botonCargandoFila
                    }
                  >

                    <ActivityIndicator
                      color="#FFFFFF"
                    />

                    <Text
                      style={
                        styles.botonCargandoTexto
                      }
                    >
                      Validando archivo...
                    </Text>

                  </View>

                )
                : (

                  <Text
                    style={
                      styles.botonImportarTexto
                    }
                  >
                    {
                      fuenteInstitucionalDisponible
                        ? 'CAMBIAR ARCHIVO EXCEL'
                        : 'SELECCIONAR ARCHIVO EXCEL'
                    }
                  </Text>
                )
            }

          </Pressable>

        </View>


        {/* ======================================== */}
        {/* ARCHIVO */}
        {/* ======================================== */}

        {
          nombreArchivo !==
            null && (

            <View
              style={
                styles.tarjetaArchivo
              }
            >

              <Text
                style={
                  styles.archivoEtiqueta
                }
              >
                ARCHIVO SELECCIONADO
              </Text>

              <Text
                style={
                  styles.nombreArchivo
                }
              >
                {nombreArchivo}
              </Text>

              {
                fuenteInstitucionalDisponible && (

                  <Text
                    style={
                      styles.archivoEstadoValido
                    }
                  >
                    ✓ Archivo validado correctamente
                  </Text>
                )
              }

            </View>
          )
        }


        {/* ======================================== */}
        {/* ERRORES */}
        {/* ======================================== */}

        {
          errores.length >
            0 && (

            <View
              style={
                styles.errorContainer
              }
            >

              <Text
                style={
                  styles.errorTitulo
                }
              >
                ⚠ Archivo no válido
              </Text>

              <Text
                style={
                  styles.errorDescripcion
                }
              >
                La fuente institucional no puede
                utilizarse:
              </Text>

              {
                errores.map(
                  (
                    error,
                    indice
                  ) => (

                    <Text
                      key={
                        `${error}-${indice}`
                      }
                      style={
                        styles.errorTexto
                      }
                    >
                      • {error}
                    </Text>
                  )
                )
              }

            </View>
          )
        }


        {/* ======================================== */}
        {/* ARCHIVO VÁLIDO */}
        {/* ======================================== */}

        {
          fuenteInstitucionalDisponible &&
          tablas !== null && (

            <View
              style={
                styles.exitoContainer
              }
            >

              <Text
                style={
                  styles.exitoTitulo
                }
              >
                ✓ Fuente institucional disponible
              </Text>

              <Text
                style={
                  styles.exitoDescripcion
                }
              >
                El archivo fue validado y ya puede utilizarse.
              </Text>


              <View
                style={
                  styles.resumenContainer
                }
              >

                <FilaResumen
                  nombre="Peso / longitud"
                  cantidad={
                    totalPesoLongitud
                  }
                />

                <FilaResumen
                  nombre="Peso / estatura"
                  cantidad={
                    totalPesoEstatura
                  }
                />

                <FilaResumen
                  nombre="IMC / edad"
                  cantidad={
                    totalImcEdad
                  }
                />


                <View
                  style={
                    styles.separador
                  }
                />


                <FilaResumen
                  nombre="Total"
                  cantidad={
                    totalFilas
                  }
                  destacado
                />

              </View>


              {
                fuenteActiva ===
                  'institucional'
                  ? (

                    <View
                      style={
                        styles.fuenteActivaConfirmacion
                      }
                    >

                      <Text
                        style={
                          styles.fuenteActivaConfirmacionTexto
                        }
                      >
                        ✓ Esta fuente está activa
                      </Text>

                    </View>

                  )
                  : (

                    <Pressable
                      style={
                        styles.botonActivar
                      }
                      onPress={() =>
                        seleccionarFuente(
                          'institucional'
                        )
                      }
                    >

                      <Text
                        style={
                          styles.botonActivarTexto
                        }
                      >
                        USAR FUENTE INSTITUCIONAL
                      </Text>

                    </Pressable>
                  )
              }

            </View>
          )
        }


        {/* ======================================== */}
        {/* ELIMINAR */}
        {/* ======================================== */}

        {
          fuenteInstitucionalDisponible && (

            <Pressable
              style={
                styles.botonLimpiar
              }
              onPress={
                limpiarSeleccion
              }
            >

              <Text
                style={
                  styles.botonLimpiarTexto
                }
              >
                ELIMINAR FUENTE INSTITUCIONAL
              </Text>

            </Pressable>
          )
        }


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
              styles.botonVolverTexto
            }
          >
            VOLVER
          </Text>

        </Pressable>

      </ScrollView>

    </SafeAreaView>
  );
}


// ==================================================
// FILA DE RESUMEN
// ==================================================

interface FilaResumenProps {

  nombre:
    string;

  cantidad:
    number;

  destacado?:
    boolean;
}


function FilaResumen({

  nombre,
  cantidad,
  destacado = false,

}: FilaResumenProps) {

  return (
    <View
      style={
        styles.filaResumen
      }
    >

      <Text
        style={
          destacado
            ? styles.resumenNombreDestacado
            : styles.resumenNombre
        }
      >
        {nombre}
      </Text>

      <Text
        style={
          destacado
            ? styles.resumenCantidadDestacada
            : styles.resumenCantidad
        }
      >
        {cantidad} filas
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

    // ==================================================
    // TARJETAS
    // ==================================================

    tarjeta: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 16,
      padding: 14,
      marginBottom: 14,
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
    },

    tarjetaTitulo: {
      fontSize: 17,
      fontWeight: '800',
      color: '#17202A',
      marginBottom: 5,
    },

    textoSecundario: {
      fontSize: 11,
      lineHeight: 16,
      color: '#667085',
    },

    // ==================================================
    // FUENTE ACTIVA
    // ==================================================

    tarjetaEstado: {
      backgroundColor:
        '#FFFFFF',
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
      borderLeftWidth: 4,
      borderLeftColor:
        '#1565C0',
      borderRadius: 16,
      padding: 14,
      marginBottom: 14,
    },

    estadoEtiqueta: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 0.7,
      color: '#1565C0',
      marginBottom: 9,
    },

    estadoFila: {
      flexDirection: 'row',
      alignItems: 'center',
    },

    estadoIndicador: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor:
        '#1F7A4D',
      marginRight: 10,
    },

    estadoInformacion: {
      flex: 1,
    },

    estadoNombre: {
      fontSize: 17,
      fontWeight: '800',
      color: '#17202A',
    },

    estadoDetalle: {
      fontSize: 10,
      color: '#667085',
      marginTop: 2,
    },

    estadoNota: {
      fontSize: 10,
      lineHeight: 15,
      color: '#667085',
      marginTop: 10,
    },

    // ==================================================
    // OPCIONES
    // ==================================================

    opcionFuente: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
      borderRadius: 12,
      padding: 12,
      marginTop: 10,
      backgroundColor:
        '#FFFFFF',
    },

    opcionFuenteActiva: {
      borderWidth: 2,
      borderColor:
        '#1565C0',
      backgroundColor:
        '#F4F9FE',
    },

    opcionFuenteDeshabilitada: {
      backgroundColor:
        '#F8FAFC',
      opacity: 0.6,
    },

    radioExterior: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor:
        '#98A2B3',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
      marginTop: 1,
    },

    radioExteriorActivo: {
      borderColor:
        '#1565C0',
    },

    radioInterior: {
      width: 9,
      height: 9,
      borderRadius: 5,
      backgroundColor:
        '#1565C0',
    },

    radioDeshabilitado: {
      borderColor:
        '#D0D5DD',
    },

    opcionContenido: {
      flex: 1,
    },

    opcionTituloFila: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
    },

    opcionTitulo: {
      fontSize: 14,
      fontWeight: '800',
      color: '#17202A',
    },

    opcionDescripcion: {
      fontSize: 10,
      lineHeight: 15,
      color: '#667085',
      marginTop: 3,
    },

    opcionDisponible: {
      fontSize: 10,
      fontWeight: '700',
      color: '#1F7A4D',
      marginTop: 6,
    },

    opcionNoDisponible: {
      fontSize: 10,
      fontWeight: '700',
      color: '#7A5700',
      marginTop: 6,
    },

    textoDeshabilitado: {
      color: '#98A2B3',
    },

    badgePredeterminado: {
      backgroundColor:
        '#E6F0FA',
      borderRadius: 20,
      paddingHorizontal: 7,
      paddingVertical: 3,
      marginLeft: 7,
    },

    badgePredeterminadoTexto: {
      fontSize: 8,
      fontWeight: '800',
      color: '#1565C0',
    },

    ayudaCambio: {
      backgroundColor:
        '#F8FAFC',
      borderRadius: 8,
      padding: 9,
      marginTop: 10,
    },

    ayudaCambioTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#667085',
    },

    // ==================================================
    // FORMATO
    // ==================================================

    formatoContainer: {
      backgroundColor:
        '#F8FAFC',
      borderRadius: 10,
      padding: 11,
      marginTop: 12,
      borderLeftWidth: 3,
      borderLeftColor:
        '#9EBAD3',
    },

    formatoTitulo: {
      fontSize: 12,
      fontWeight: '800',
      color: '#344054',
      marginBottom: 4,
    },

    formatoFila: {
      paddingVertical: 5,
    },

    formatoNombre: {
      fontSize: 11,
      fontWeight: '800',
      color: '#344054',
    },

    formatoDetalle: {
      fontSize: 9,
      color: '#667085',
      marginTop: 1,
    },

    // ==================================================
    // IMPORTAR
    // ==================================================

    botonImportar: {
      backgroundColor:
        '#0F4C81',
      borderRadius: 11,
      paddingVertical: 13,
      paddingHorizontal: 12,
      alignItems: 'center',
      marginTop: 14,
    },

    botonDeshabilitado: {
      opacity: 0.6,
    },

    botonImportarTexto: {
      color: '#FFFFFF',
      fontSize: 11,
      fontWeight: '800',
      textAlign: 'center',
      letterSpacing: 0.3,
    },

    botonCargandoFila: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },

    botonCargandoTexto: {
      color: '#FFFFFF',
      fontSize: 11,
      fontWeight: '800',
      marginLeft: 8,
    },

    // ==================================================
    // ARCHIVO
    // ==================================================

    tarjetaArchivo: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 14,
      padding: 13,
      marginBottom: 14,
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
    },

    archivoEtiqueta: {
      fontSize: 9,
      fontWeight: '800',
      color: '#667085',
      letterSpacing: 0.5,
      marginBottom: 5,
    },

    nombreArchivo: {
      fontSize: 13,
      fontWeight: '700',
      color: '#17202A',
    },

    archivoEstadoValido: {
      fontSize: 10,
      fontWeight: '700',
      color: '#1F7A4D',
      marginTop: 6,
    },

    // ==================================================
    // ERROR
    // ==================================================

    errorContainer: {
      backgroundColor:
        '#FFF1F0',
      borderLeftWidth: 4,
      borderLeftColor:
        '#B42318',
      borderRadius: 14,
      padding: 13,
      marginBottom: 14,
    },

    errorTitulo: {
      fontSize: 14,
      fontWeight: '800',
      color: '#9A2C25',
    },

    errorDescripcion: {
      fontSize: 10,
      lineHeight: 15,
      color: '#9A2C25',
      marginTop: 5,
      marginBottom: 5,
    },

    errorTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#9A2C25',
      marginTop: 2,
    },

    // ==================================================
    // ÉXITO
    // ==================================================

    exitoContainer: {
      backgroundColor:
        '#F3FBF6',
      borderLeftWidth: 4,
      borderLeftColor:
        '#1F7A4D',
      borderRadius: 14,
      padding: 13,
      marginBottom: 14,
    },

    exitoTitulo: {
      fontSize: 14,
      fontWeight: '800',
      color: '#1F6B43',
    },

    exitoDescripcion: {
      fontSize: 10,
      lineHeight: 15,
      color: '#2F6B4A',
      marginTop: 4,
    },

    // ==================================================
    // RESUMEN
    // ==================================================

    resumenContainer: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 10,
      padding: 10,
      marginTop: 10,
      borderWidth: 1,
      borderColor:
        '#E3E8EE',
    },

    filaResumen: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 4,
    },

    resumenNombre: {
      fontSize: 10,
      color: '#667085',
    },

    resumenCantidad: {
      fontSize: 10,
      fontWeight: '700',
      color: '#344054',
    },

    resumenNombreDestacado: {
      fontSize: 11,
      fontWeight: '800',
      color: '#17202A',
    },

    resumenCantidadDestacada: {
      fontSize: 11,
      fontWeight: '800',
      color: '#17202A',
    },

    separador: {
      borderTopWidth: 1,
      borderTopColor:
        '#E7EBEF',
      marginVertical: 4,
    },

    // ==================================================
    // ACTIVACIÓN
    // ==================================================

    botonActivar: {
      backgroundColor:
        '#1F7A4D',
      borderRadius: 10,
      paddingVertical: 12,
      alignItems: 'center',
      marginTop: 12,
    },

    botonActivarTexto: {
      color: '#FFFFFF',
      fontSize: 11,
      fontWeight: '800',
    },

    fuenteActivaConfirmacion: {
      backgroundColor:
        '#DFF3E7',
      borderRadius: 10,
      paddingVertical: 10,
      paddingHorizontal: 10,
      alignItems: 'center',
      marginTop: 12,
    },

    fuenteActivaConfirmacionTexto: {
      fontSize: 11,
      fontWeight: '800',
      color: '#1F6B43',
    },

    // ==================================================
    // BOTONES INFERIORES
    // ==================================================

    botonLimpiar: {
      borderWidth: 1,
      borderColor:
        '#D8AAA6',
      borderRadius: 10,
      paddingVertical: 12,
      alignItems: 'center',
      marginBottom: 7,
      backgroundColor:
        '#FFF9F8',
    },

    botonLimpiarTexto: {
      color: '#9A2C25',
      fontSize: 10,
      fontWeight: '800',
    },

    botonVolver: {
      paddingVertical: 14,
      alignItems: 'center',
    },

    botonVolverTexto: {
      color: '#344054',
      fontSize: 12,
      fontWeight: '700',
    },
  });
