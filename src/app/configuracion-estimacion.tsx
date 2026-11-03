import {
  router,
  useFocusEffect,
} from 'expo-router';

import {
  useSQLiteContext,
} from 'expo-sqlite';

import {
  useCallback,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import * as DocumentPicker
  from 'expo-document-picker';

import * as FileSystem
  from 'expo-file-system/legacy';

import {
  leerPerfilDesdeExcel,
} from '@/domain/patient/weightEstimationExcel';

import {
  crearPerfilHospital,
} from '@/domain/patient/weightEstimationProfile';

import type {
  PerfilEstimacionHospital,
  TablasPerfilHospital,
} from '@/domain/patient/weightEstimationProfile';

import {
  activarPerfilHospital,
  guardarPerfilHospital,
  obtenerPerfilHospital,
  obtenerTipoPerfilActivo,
  restaurarPerfilOMS,
} from '@/data/weightEstimation/weightEstimationProfileRepository';

import type {
  TipoPerfilActivo,
} from '@/data/weightEstimation/weightEstimationProfileRepository';

// ==================================================
// PANTALLA
// ==================================================

export default function ConfiguracionEstimacionScreen() {

  // ==================================================
  // BASE DE DATOS
  // ==================================================

  const db =
    useSQLiteContext();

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
  // TABLAS IMPORTADAS
  // ==================================================

  const [
    tablas,
    setTablas,
  ] =
    useState<
      TablasPerfilHospital | null
    >(null);

  // ==================================================
  // PERFIL HOSPITAL GUARDADO
  // ==================================================

  const [
    perfilGuardado,
    setPerfilGuardado,
  ] =
    useState<
      PerfilEstimacionHospital | null
    >(null);

  // ==================================================
  // PERFIL ACTIVO
  // ==================================================

  const [
    tipoPerfilActivo,
    setTipoPerfilActivo,
  ] =
    useState<TipoPerfilActivo>(
      'oms'
    );

  // ==================================================
  // METADATOS
  // ==================================================

  const [
    nombrePerfil,
    setNombrePerfil,
  ] =
    useState('');

  const [
    fuentePerfil,
    setFuentePerfil,
  ] =
    useState('');

  const [
    versionPerfil,
    setVersionPerfil,
  ] =
    useState('');

  // ==================================================
  // ERRORES
  // ==================================================

  const [
    errores,
    setErrores,
  ] =
    useState<string[]>([]);

  // ==================================================
  // ESTADOS DE CARGA
  // ==================================================

  const [
    cargando,
    setCargando,
  ] =
    useState(false);

  const [
    guardando,
    setGuardando,
  ] =
    useState(false);

  const [
    procesandoPerfil,
    setProcesandoPerfil,
  ] =
    useState(false);

  // ==================================================
  // CARGAR CONFIGURACIÓN
  // ==================================================

  const cargarConfiguracion =
    useCallback(
      async () => {

        try {

          const [
            perfil,
            tipoActivo,
          ] =
            await Promise.all([
              obtenerPerfilHospital(
                db
              ),

              obtenerTipoPerfilActivo(
                db
              ),
            ]);

          setPerfilGuardado(
            perfil
          );

          setTipoPerfilActivo(
            tipoActivo
          );

        } catch (error) {

          console.error(
            'Error cargando configuración de estimación:',
            error
          );
        }
      },
      [
        db,
      ]
    );

  // ==================================================
  // RECARGAR AL ENTRAR
  // ==================================================

  useFocusEffect(
    useCallback(
      () => {

        void cargarConfiguracion();

      },
      [
        cargarConfiguracion,
      ]
    )
  );

  // ==================================================
  // SELECCIONAR EXCEL
  // ==================================================

  const seleccionarExcel =
    async () => {

      let archivoTemporal:
        string | null = null;

      try {

        setErrores(
          []
        );

        setTablas(
          null
        );

        setNombreArchivo(
          null
        );

        const resultado =
          await DocumentPicker
            .getDocumentAsync({

              type:
                '*/*',

              multiple:
                false,

              copyToCacheDirectory:
                false,
            });

        if (
          resultado.canceled
        ) {
          return;
        }

        const asset =
          resultado.assets[0];

        if (
          !asset
        ) {

          setErrores([
            'No fue posible obtener el archivo seleccionado.',
          ]);

          return;
        }

        const nombre =
          asset.name ??
          'archivo';

        const nombreMinuscula =
          nombre.toLowerCase();

        const esExcel =
          nombreMinuscula.endsWith(
            '.xlsx'
          ) ||
          nombreMinuscula.endsWith(
            '.xls'
          );

        setNombreArchivo(
          nombre
        );

        if (
          !esExcel
        ) {

          setErrores([
            'El archivo seleccionado debe tener extensión .xlsx o .xls.',
          ]);

          return;
        }

        const nombreSinExtension =
          nombre.replace(
            /\.(xlsx|xls)$/i,
            ''
          );

        setNombrePerfil(
          nombreSinExtension
        );

        setFuentePerfil(
          ''
        );

        setVersionPerfil(
          ''
        );

        setCargando(
          true
        );

        const cacheDirectory =
          FileSystem.cacheDirectory;

        if (
          cacheDirectory === null
        ) {

          setErrores([
            'No fue posible acceder al almacenamiento temporal de la aplicación.',
          ]);

          return;
        }

        const extension =
          nombreMinuscula.endsWith(
            '.xls'
          )
            ? '.xls'
            : '.xlsx';

        archivoTemporal =
          `${cacheDirectory}perfil_estimacion_${Date.now()}${extension}`;

        await FileSystem.copyAsync({

          from:
            asset.uri,

          to:
            archivoTemporal,
        });

        const datosBase64 =
          await FileSystem
            .readAsStringAsync(
              archivoTemporal,
              {
                encoding:
                  FileSystem
                    .EncodingType
                    .Base64,
              }
            );

        const lectura =
          leerPerfilDesdeExcel({
            base64:
              datosBase64,
          });

        if (
          !lectura.valido
        ) {

          setErrores(
            lectura.errores
          );

          setTablas(
            null
          );

          return;
        }

        setTablas(
          lectura.tablas
        );

        setErrores(
          []
        );

      } catch (error) {

        console.error(
          'Error importando perfil:',
          error
        );

        setTablas(
          null
        );

        setErrores([
          'No fue posible leer el archivo seleccionado.',
        ]);

      } finally {

        if (
          archivoTemporal !==
          null
        ) {

          try {

            await FileSystem.deleteAsync(
              archivoTemporal,
              {
                idempotent:
                  true,
              }
            );

          } catch (error) {

            console.warn(
              'No se pudo eliminar el archivo temporal:',
              error
            );
          }
        }

        setCargando(
          false
        );
      }
    };

  // ==================================================
  // GUARDAR PERFIL CONFIRMADO
  // ==================================================

  const guardarPerfilConfirmado =
    async () => {

      if (
        tablas === null
      ) {
        return;
      }

      try {

        setGuardando(
          true
        );

        const resultado =
          crearPerfilHospital({

            id:
              `hospital-${Date.now()}`,

            nombre:
              nombrePerfil.trim(),

            descripcion:
              nombreArchivo
                ? `Importado desde ${nombreArchivo}`
                : 'Perfil hospital importado',

            fuente:
              fuentePerfil.trim(),

            version:
              versionPerfil.trim(),

            fechaImportacion:
              new Date().toISOString(),

            tablas,
          });

        if (
          !resultado.valido
        ) {

          Alert.alert(
            'Perfil inválido',
            resultado.errores.join(
              '\n'
            )
          );

          return;
        }

        // ==================================================
        // SEGURIDAD
        // ==================================================
        //
        // Guardar o reemplazar un perfil NUNCA debe
        // activarlo automáticamente.
        //
        // Por eso primero restauramos OMS.
        // ==================================================

        await restaurarPerfilOMS(
          db
        );

        await guardarPerfilHospital(
          db,
          resultado.perfil
        );

        await cargarConfiguracion();

        setNombreArchivo(
          null
        );

        setTablas(
          null
        );

        setErrores(
          []
        );

        setNombrePerfil(
          ''
        );

        setFuentePerfil(
          ''
        );

        setVersionPerfil(
          ''
        );

        Alert.alert(
          'Perfil guardado',
          'El perfil hospital fue guardado correctamente.\n\nOMS permanece como método activo hasta que el perfil hospital sea activado explícitamente.'
        );

      } catch (error) {

        console.error(
          'Error guardando perfil hospital:',
          error
        );

        Alert.alert(
          'Error',
          'No fue posible guardar el perfil hospital.'
        );

      } finally {

        setGuardando(
          false
        );
      }
    };

  // ==================================================
  // GUARDAR PERFIL
  // ==================================================

  const guardarPerfil =
    () => {

      if (
        tablas === null
      ) {

        Alert.alert(
          'Sin perfil válido',
          'Primero seleccione y valide un archivo Excel.'
        );

        return;
      }

      if (
        nombrePerfil.trim() ===
        ''
      ) {

        Alert.alert(
          'Nombre requerido',
          'Ingrese un nombre para el perfil hospital.'
        );

        return;
      }

      if (
        fuentePerfil.trim() ===
        ''
      ) {

        Alert.alert(
          'Fuente requerida',
          'Ingrese la institución o fuente responsable de las referencias.'
        );

        return;
      }

      if (
        versionPerfil.trim() ===
        ''
      ) {

        Alert.alert(
          'Versión requerida',
          'Ingrese una versión para el perfil.'
        );

        return;
      }

      if (
        perfilGuardado !==
        null
      ) {

        Alert.alert(
          'Reemplazar perfil hospital',
          `Ya existe el perfil "${perfilGuardado.nombre}".\n\nAl reemplazarlo, OMS quedará nuevamente como perfil activo hasta que el nuevo perfil sea activado de forma explícita.`,
          [
            {
              text:
                'Cancelar',

              style:
                'cancel',
            },

            {
              text:
                'Reemplazar',

              style:
                'destructive',

              onPress:
                () => {

                  void guardarPerfilConfirmado();
                },
            },
          ]
        );

        return;
      }

      void guardarPerfilConfirmado();
    };

  // ==================================================
  // ACTIVAR PERFIL HOSPITAL
  // ==================================================

  const ejecutarActivacionHospital =
    async () => {

      try {

        setProcesandoPerfil(
          true
        );

        await activarPerfilHospital(
          db
        );

        await cargarConfiguracion();

        Alert.alert(
          'Perfil hospital activado',
          'El estimador utilizará ahora las referencias del perfil hospital seleccionado.\n\nSi no existe una coincidencia exacta para los datos ingresados, no se calculará un peso de referencia.'
        );

      } catch (error) {

        console.error(
          'Error activando perfil hospital:',
          error
        );

        Alert.alert(
          'Error',
          'No fue posible activar el perfil hospital.'
        );

      } finally {

        setProcesandoPerfil(
          false
        );
      }
    };

  const confirmarActivacionHospital =
    () => {

      if (
        perfilGuardado === null
      ) {

        Alert.alert(
          'Perfil no disponible',
          'No existe un perfil hospital válido para activar.'
        );

        return;
      }

      Alert.alert(
        'Activar perfil hospital',
        `Se utilizará "${perfilGuardado.nombre}" como referencia para estimar el peso.\n\nFuente: ${perfilGuardado.fuente}\nVersión: ${perfilGuardado.version}`,
        [
          {
            text:
              'Cancelar',

            style:
              'cancel',
          },

          {
            text:
              'Activar',

            onPress:
              () => {

                void ejecutarActivacionHospital();
              },
          },
        ]
      );
    };

  // ==================================================
  // RESTAURAR OMS
  // ==================================================

  const ejecutarRestauracionOMS =
    async () => {

      try {

        setProcesandoPerfil(
          true
        );

        await restaurarPerfilOMS(
          db
        );

        await cargarConfiguracion();

        Alert.alert(
          'OMS restaurado',
          'Las referencias OMS 2006 + OMS 2007 vuelven a ser el método activo de estimación.'
        );

      } catch (error) {

        console.error(
          'Error restaurando OMS:',
          error
        );

        Alert.alert(
          'Error',
          'No fue posible restaurar el perfil OMS.'
        );

      } finally {

        setProcesandoPerfil(
          false
        );
      }
    };

  const confirmarRestauracionOMS =
    () => {

      Alert.alert(
        'Restaurar OMS',
        '¿Desea volver a utilizar las referencias OMS como método de estimación?',
        [
          {
            text:
              'Cancelar',

            style:
              'cancel',
          },

          {
            text:
              'Restaurar OMS',

            onPress:
              () => {

                void ejecutarRestauracionOMS();
              },
          },
        ]
      );
    };

  // ==================================================
  // LIMPIAR
  // ==================================================

  const limpiarSeleccion =
    () => {

      setNombreArchivo(
        null
      );

      setTablas(
        null
      );

      setErrores(
        []
      );

      setNombrePerfil(
        ''
      );

      setFuentePerfil(
        ''
      );

      setVersionPerfil(
        ''
      );
    };

  // ==================================================
  // CONTADORES
  // ==================================================

  const totalPesoLongitud =
    tablas?.pesoLongitud.length ??
    0;

  const totalPesoEstatura =
    tablas?.pesoEstatura.length ??
    0;

  const totalImcEdad =
    tablas?.imcEdad.length ??
    0;

  const totalFilas =
    totalPesoLongitud +
    totalPesoEstatura +
    totalImcEdad;

  const totalGuardado =
    perfilGuardado
      ? (
          perfilGuardado.tablas
            .pesoLongitud.length +
          perfilGuardado.tablas
            .pesoEstatura.length +
          perfilGuardado.tablas
            .imcEdad.length
        )
      : 0;

  const hospitalActivo =
    tipoPerfilActivo ===
      'hospital' &&
    perfilGuardado !==
      null;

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
        keyboardShouldPersistTaps="handled"
      >

        <Text
          style={
            styles.titulo
          }
        >
          Configuración de estimación
        </Text>

        <Text
          style={
            styles.subtitulo
          }
        >
          Configure las referencias que
          podrán utilizarse para estimar
          el peso del paciente.
        </Text>

        {/* ======================================== */}
        {/* PERFIL ACTIVO */}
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
            Perfil activo
          </Text>

          <View
            style={
              styles.perfilActivo
            }
          >

            <Text
              style={
                styles.indicadorActivo
              }
            >
              ●
            </Text>

            <View
              style={
                styles.perfilInformacion
              }
            >

              <Text
                style={
                  styles.perfilNombre
                }
              >
                {
                  hospitalActivo
                  ? perfilGuardado?.nombre ??
                    'Perfil hospital'
                  : 'OMS / WHO'
                }
              </Text>

              <Text
                style={
                  styles.perfilDetalle
                }
              >
                {
                  hospitalActivo
                    ? `Versión ${perfilGuardado.version}`
                    : 'OMS 2006 + OMS 2007'
                }
              </Text>

            </View>

            <Text
              style={
                styles.estadoActivo
              }
            >
              ACTIVO
            </Text>

          </View>

          <Text
            style={
              styles.textoSecundario
            }
          >
            {
              hospitalActivo
                ? 'Las estimaciones utilizarán las referencias institucionales del perfil hospital activo.'
                : 'Las estimaciones utilizarán las referencias OMS predeterminadas de la aplicación.'
            }
          </Text>

        </View>

        {/* ======================================== */}
        {/* PERFIL HOSPITAL GUARDADO */}
        {/* ======================================== */}

        {perfilGuardado !==
          null && (

          <View
            style={
              styles.perfilGuardadoContainer
            }
          >

            <Text
              style={
                styles.perfilGuardadoTitulo
              }
            >
              Perfil hospital disponible
            </Text>

            <Text
              style={
                styles.perfilGuardadoNombre
              }
            >
              {perfilGuardado.nombre}
            </Text>

            <Text
              style={
                styles.perfilGuardadoDato
              }
            >
              Fuente: {perfilGuardado.fuente}
            </Text>

            <Text
              style={
                styles.perfilGuardadoDato
              }
            >
              Versión: {perfilGuardado.version}
            </Text>

            <Text
              style={
                styles.perfilGuardadoDato
              }
            >
              Referencias guardadas: {totalGuardado}
            </Text>

            <View
              style={
                hospitalActivo
                  ? styles.estadoPerfilActivo
                  : styles.estadoDisponible
              }
            >

              <Text
                style={
                  hospitalActivo
                    ? styles.estadoPerfilActivoTexto
                    : styles.estadoDisponibleTexto
                }
              >
                {
                  hospitalActivo
                    ? 'PERFIL HOSPITAL ACTIVO'
                    : 'GUARDADO — NO ACTIVO'
                }
              </Text>

            </View>

            {!hospitalActivo && (

              <Pressable
                style={[
                  styles.botonActivar,

                  procesandoPerfil &&
                    styles.botonDeshabilitado,
                ]}
                disabled={
                  procesandoPerfil
                }
                onPress={
                  confirmarActivacionHospital
                }
              >

                {
                  procesandoPerfil
                    ? (

                      <ActivityIndicator
                        color="#FFFFFF"
                      />

                    )
                    : (

                      <Text
                        style={
                          styles.botonActivarTexto
                        }
                      >
                        ACTIVAR PERFIL HOSPITAL
                      </Text>
                    )
                }

              </Pressable>
            )}

            {hospitalActivo && (

              <Pressable
                style={[
                  styles.botonRestaurar,

                  procesandoPerfil &&
                    styles.botonDeshabilitado,
                ]}
                disabled={
                  procesandoPerfil
                }
                onPress={
                  confirmarRestauracionOMS
                }
              >

                <Text
                  style={
                    styles.botonRestaurarTexto
                  }
                >
                  RESTAURAR PERFIL OMS
                </Text>

              </Pressable>
            )}

          </View>
        )}

        {/* ======================================== */}
        {/* IMPORTAR */}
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
            Importar perfil hospital
          </Text>

          <Text
            style={
              styles.textoSecundario
            }
          >
            Seleccione un archivo Excel
            con las tablas institucionales
            de estimación de peso.
          </Text>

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
              Formato esperado
            </Text>

            <Text
              style={
                styles.formatoTexto
              }
            >
              Hoja: peso_longitud
            </Text>

            <Text
              style={
                styles.formatoDetalle
              }
            >
              sexo | longitud_cm | peso_kg
            </Text>

            <Text
              style={
                styles.formatoTexto
              }
            >
              Hoja: peso_estatura
            </Text>

            <Text
              style={
                styles.formatoDetalle
              }
            >
              sexo | estatura_cm | peso_kg
            </Text>

            <Text
              style={
                styles.formatoTexto
              }
            >
              Hoja: imc_edad
            </Text>

            <Text
              style={
                styles.formatoDetalle
              }
            >
              sexo | edad_meses | imc
            </Text>

          </View>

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

                  <ActivityIndicator
                    color="#FFFFFF"
                  />

                )
                : (

                  <Text
                    style={
                      styles.botonImportarTexto
                    }
                  >
                    SELECCIONAR ARCHIVO EXCEL
                  </Text>
                )
            }

          </Pressable>

        </View>

        {/* ======================================== */}
        {/* ARCHIVO */}
        {/* ======================================== */}

        {nombreArchivo !==
          null && (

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
              Archivo seleccionado
            </Text>

            <Text
              style={
                styles.nombreArchivo
              }
            >
              {nombreArchivo}
            </Text>

          </View>
        )}

        {/* ======================================== */}
        {/* ERRORES */}
        {/* ======================================== */}

        {errores.length >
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
              ⚠ ARCHIVO NO VÁLIDO
            </Text>

            <Text
              style={
                styles.errorDescripcion
              }
            >
              El perfil no puede utilizarse
              porque se encontraron los
              siguientes problemas:
            </Text>

            {errores.map(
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
            )}

          </View>
        )}

        {/* ======================================== */}
        {/* ARCHIVO VÁLIDO */}
        {/* ======================================== */}

        {tablas !==
          null && (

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
              ✓ ARCHIVO VALIDADO
            </Text>

            <Text
              style={
                styles.exitoDescripcion
              }
            >
              El archivo cumple con la
              estructura requerida.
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

            <View
              style={
                styles.formularioPerfil
              }
            >

              <Text
                style={
                  styles.formularioTitulo
                }
              >
                Datos del perfil
              </Text>

              <Text
                style={
                  styles.label
                }
              >
                Nombre
              </Text>

              <TextInput
                style={
                  styles.input
                }
                value={
                  nombrePerfil
                }
                onChangeText={
                  setNombrePerfil
                }
                placeholder="Ej: Hospital FRZ"
              />

              <Text
                style={
                  styles.label
                }
              >
                Fuente / institución
              </Text>

              <TextInput
                style={
                  styles.input
                }
                value={
                  fuentePerfil
                }
                onChangeText={
                  setFuentePerfil
                }
                placeholder="Ej: Hospital..."
              />

              <Text
                style={
                  styles.label
                }
              >
                Versión
              </Text>

              <TextInput
                style={
                  styles.input
                }
                value={
                  versionPerfil
                }
                onChangeText={
                  setVersionPerfil
                }
                placeholder="Ej: 2026"
              />

            </View>

            <Pressable
              style={[
                styles.botonGuardar,

                guardando &&
                  styles.botonDeshabilitado,
              ]}
              disabled={
                guardando
              }
              onPress={
                guardarPerfil
              }
            >

              {
                guardando
                  ? (

                    <ActivityIndicator
                      color="#FFFFFF"
                    />

                  )
                  : (

                    <Text
                      style={
                        styles.botonGuardarTexto
                      }
                    >
                      GUARDAR PERFIL HOSPITAL
                    </Text>
                  )
              }

            </Pressable>

            <Text
              style={
                styles.exitoNota
              }
            >
              Guardar o reemplazar un
              perfil deja OMS activo hasta
              que el nuevo perfil hospital
              sea activado explícitamente.
            </Text>

          </View>
        )}

        {/* ======================================== */}
        {/* LIMPIAR */}
        {/* ======================================== */}

        {nombreArchivo !==
          null && (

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
              LIMPIAR SELECCIÓN
            </Text>

          </Pressable>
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
  nombre: string;
  cantidad: number;
  destacado?: boolean;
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
        '#F5F7FA',
    },

    contenido: {
      paddingHorizontal: 24,
      paddingTop: 60,
      paddingBottom: 40,
    },

    titulo: {
      fontSize: 28,
      fontWeight: '700',
    },

    subtitulo: {
      fontSize: 15,
      lineHeight: 21,
      color: '#666666',
      marginTop: 8,
      marginBottom: 24,
    },

    tarjeta: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 14,
      padding: 18,
      marginBottom: 16,
    },

    tarjetaTitulo: {
      fontSize: 19,
      fontWeight: '700',
      marginBottom: 10,
    },

    textoSecundario: {
      fontSize: 14,
      lineHeight: 20,
      color: '#666666',
    },

    perfilActivo: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },

    indicadorActivo: {
      fontSize: 19,
      color: '#2E7D32',
      marginRight: 10,
    },

    perfilInformacion: {
      flex: 1,
    },

    perfilNombre: {
      fontSize: 17,
      fontWeight: '700',
    },

    perfilDetalle: {
      fontSize: 13,
      color: '#666666',
      marginTop: 2,
    },

    estadoActivo: {
      fontSize: 11,
      fontWeight: '700',
      color: '#1B5E20',
      backgroundColor:
        '#E8F5E9',
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 5,
    },

    perfilGuardadoContainer: {
      backgroundColor:
        '#E8F1FB',
      borderWidth: 1,
      borderColor:
        '#B8D4F0',
      borderRadius: 14,
      padding: 18,
      marginBottom: 16,
    },

    perfilGuardadoTitulo: {
      fontSize: 15,
      fontWeight: '700',
      color: '#1565C0',
    },

    perfilGuardadoNombre: {
      fontSize: 20,
      fontWeight: '700',
      marginTop: 8,
    },

    perfilGuardadoDato: {
      fontSize: 13,
      color: '#555555',
      marginTop: 5,
    },

    estadoDisponible: {
      alignSelf: 'flex-start',
      backgroundColor:
        '#FFF3CD',
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 6,
      marginTop: 12,
    },

    estadoDisponibleTexto: {
      fontSize: 11,
      fontWeight: '700',
      color: '#664D03',
    },

    estadoPerfilActivo: {
      alignSelf: 'flex-start',
      backgroundColor:
        '#E8F5E9',
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 6,
      marginTop: 12,
    },

    estadoPerfilActivoTexto: {
      fontSize: 11,
      fontWeight: '700',
      color: '#1B5E20',
    },

    botonActivar: {
      backgroundColor:
        '#2E7D32',
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: 14,
    },

    botonActivarTexto: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '700',
    },

    botonRestaurar: {
      borderWidth: 1,
      borderColor:
        '#1565C0',
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: 14,
      backgroundColor:
        '#FFFFFF',
    },

    botonRestaurarTexto: {
      color: '#1565C0',
      fontSize: 14,
      fontWeight: '700',
    },

    formatoContainer: {
      backgroundColor:
        '#F5F7FA',
      borderRadius: 10,
      padding: 14,
      marginTop: 16,
    },

    formatoTitulo: {
      fontSize: 14,
      fontWeight: '700',
      marginBottom: 10,
    },

    formatoTexto: {
      fontSize: 13,
      fontWeight: '700',
      marginTop: 7,
    },

    formatoDetalle: {
      fontSize: 12,
      color: '#666666',
      marginTop: 2,
    },

    botonImportar: {
      backgroundColor:
        '#1565C0',
      borderRadius: 10,
      paddingVertical: 15,
      paddingHorizontal: 12,
      alignItems: 'center',
      marginTop: 18,
    },

    botonDeshabilitado: {
      opacity: 0.6,
    },

    botonImportarTexto: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '700',
      textAlign: 'center',
    },

    nombreArchivo: {
      fontSize: 15,
      fontWeight: '600',
      color: '#333333',
    },

    errorContainer: {
      backgroundColor:
        '#FDECEC',
      borderWidth: 1,
      borderColor:
        '#F5B7B1',
      borderRadius: 14,
      padding: 18,
      marginBottom: 16,
    },

    errorTitulo: {
      fontSize: 17,
      fontWeight: '700',
      color: '#842029',
    },

    errorDescripcion: {
      fontSize: 13,
      lineHeight: 19,
      color: '#842029',
      marginTop: 7,
      marginBottom: 8,
    },

    errorTexto: {
      fontSize: 13,
      lineHeight: 19,
      color: '#842029',
      marginTop: 4,
    },

    exitoContainer: {
      backgroundColor:
        '#E8F5E9',
      borderWidth: 1,
      borderColor:
        '#A5D6A7',
      borderRadius: 14,
      padding: 18,
      marginBottom: 16,
    },

    exitoTitulo: {
      fontSize: 17,
      fontWeight: '700',
      color: '#1B5E20',
    },

    exitoDescripcion: {
      fontSize: 13,
      lineHeight: 19,
      color: '#1B5E20',
      marginTop: 6,
    },

    exitoNota: {
      fontSize: 12,
      lineHeight: 18,
      color: '#1B5E20',
      marginTop: 14,
    },

    resumenContainer: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 10,
      padding: 14,
      marginTop: 14,
    },

    filaResumen: {
      flexDirection: 'row',
      justifyContent:
        'space-between',
      alignItems: 'center',
      paddingVertical: 6,
    },

    resumenNombre: {
      fontSize: 14,
      color: '#555555',
    },

    resumenCantidad: {
      fontSize: 14,
      fontWeight: '600',
    },

    resumenNombreDestacado: {
      fontSize: 15,
      fontWeight: '700',
    },

    resumenCantidadDestacada: {
      fontSize: 15,
      fontWeight: '700',
    },

    separador: {
      borderTopWidth: 1,
      borderTopColor:
        '#DDDDDD',
      marginVertical: 5,
    },

    formularioPerfil: {
      marginTop: 18,
    },

    formularioTitulo: {
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 12,
    },

    label: {
      fontSize: 13,
      fontWeight: '600',
      marginTop: 10,
      marginBottom: 5,
    },

    input: {
      backgroundColor:
        '#FFFFFF',
      borderWidth: 1,
      borderColor:
        '#B8C0CC',
      borderRadius: 9,
      paddingHorizontal: 12,
      paddingVertical: 11,
      fontSize: 15,
    },

    botonGuardar: {
      backgroundColor:
        '#2E7D32',
      borderRadius: 10,
      paddingVertical: 15,
      alignItems: 'center',
      marginTop: 18,
    },

    botonGuardarTexto: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '700',
    },

    botonLimpiar: {
      borderWidth: 1,
      borderColor:
        '#B00020',
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
      marginBottom: 10,
    },

    botonLimpiarTexto: {
      color: '#B00020',
      fontSize: 14,
      fontWeight: '700',
    },

    botonVolver: {
      paddingVertical: 18,
      alignItems: 'center',
    },

    botonVolverTexto: {
      color: '#1565C0',
      fontSize: 15,
      fontWeight: '700',
    },
  });