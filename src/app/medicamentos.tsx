import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  calcularMedicamentos,
  type ResultadoMedicamento,
} from '../domain/medications/medicationRules';

import {
  calcularMidazolamConvulsion,
} from '@/domain/medications/midazolamRules';

import {
  calcularAdenosinaTsv,
} from '@/domain/medications/adenosineRules';

import {
  calcularAmiodaronaParo,
} from '@/domain/medications/amiodaroneRules';

import {
  deserializarAlergias,
  medicamentoTieneAlergia,
} from '@/domain/patient/allergies';

import PesoPacienteBanner
  from '@/components/PesoPacienteBanner';

import PesoInvalidoScreen
  from '@/components/PesoInvalidoScreen';

import AccesosRapidosReanimacion
  from '@/components/AccesosRapidosReanimacion';

import {
  obtenerPesoDesdeParametro,
} from '@/domain/patient/routeWeight';

import type {
  OrigenPeso,
} from '@/domain/patient/weightOrigin';

import {
  TarjetaMorfina,
} from '../components/TarjetaMorfina';

import {
  TarjetaFlumazenil,
} from '../components/TarjetaFlumazenil';

// ==================================================
// REFERENCIAS CLÍNICAS
// ==================================================

interface ReferenciaClinicaMedicamento {
  resumen: string;
  detalle: string;
  fuente: string;
}

function obtenerReferenciaClinicaMedicamento(
  nombre: string
): ReferenciaClinicaMedicamento | null {

  // ==================================================
  // FENTANILO
  // ==================================================

  if (
    nombre === 'Fentanilo'
  ) {
    return {
      resumen:
        '✓ Unidad verificada: mcg',

      detalle:
        'La regla de 2 mcg/kg proviene de la Hoja de PARO. La unidad fue verificada como microgramos. La presentación de referencia es 50 mcg/ml y, al diluir al medio, la concentración utilizada queda en 25 mcg/ml.',

      fuente:
        'Hoja de PARO + DailyMed / FDA',
    };
  }

  // ==================================================
  // NALOXONA
  // ==================================================

  if (
    nombre === 'Naloxona'
  ) {
    return {
      resumen:
        '✓ Unidad verificada: mcg · Máximo: 400 mcg',

      detalle:
        'La dosis de 10 mcg/kg equivale a 0,01 mg/kg. La concentración de 40 mcg/ml corresponde a la preparación registrada de 1 ml de una presentación de 0,4 mg/ml más 9 ml de solución fisiológica.',

      fuente:
        'Hoja de PARO + DailyMed',
    };
  }

  // ==================================================
  // KETAMINA
  // ==================================================

  if (
    nombre === 'Ketamina'
  ) {
    return {
      resumen:
        '✓ Uso de referencia: inducción anestésica IV',

      detalle:
        'La dosis registrada de 2 mg/kg se encuentra dentro de la pauta de inducción anestésica intravenosa descrita en la ficha oficial de ketamina. La referencia contempla una alternativa de 1 a 2 mg/kg IV.',

      fuente:
        'Hoja de PARO + DailyMed / FDA',
    };
  }

  // ==================================================
  // VECURONIO
  // ==================================================

  if (
    nombre === 'Vecuronio'
  ) {
    return {
      resumen:
        'Uso: bloqueo neuromuscular IV · Verificar según edad',

      detalle:
        'La dosis registrada de 0,1 mg/kg corresponde al extremo superior de la dosis inicial de referencia de 0,08 a 0,1 mg/kg IV. Los requerimientos pueden variar según la edad pediátrica y el contexto anestésico.',

      fuente:
        'Hoja de PARO + DailyMed / FDA',
    };
  }

  // ==================================================
  // LORAZEPAM
  // ==================================================

  if (
    nombre === 'Lorazepam'
  ) {
    return {
      resumen:
        'Uso: status epiléptico IV · Máx. 4 mg',

      detalle:
        'La pauta utilizada corresponde a 0,1 mg/kg IV con un máximo de 4 mg por dosis para status epiléptico pediátrico. La concentración de 2 mg/ml corresponde a la registrada en la Hoja de PARO.',

      fuente:
        'Hoja de PARO + guía clínica pediátrica CHOP',
    };
  }

  // ==================================================
  // ATROPINA
  // ==================================================

  if (
    nombre === 'Atropina'
  ) {
    return {
      resumen:
        'Uso: bradicardia vagal / bloqueo AV · Mín. 0,1 mg · Máx. 0,5 mg',

      detalle:
        'Para bradicardia pediátrica asociada a aumento del tono vagal o bloqueo AV: 0,02 mg/kg IV/IO, con mínimo de 0,1 mg y máximo de 0,5 mg por dosis. Puede repetirse una vez.',

      fuente:
        'Hoja de PARO + AHA / AAP 2025',
    };
  }

  // ==================================================
  // CLORURO DE CALCIO
  // ==================================================

  if (
    nombre === 'Cloruro de Ca 10%'
  ) {
    return {
      resumen:
        'Uso: hiperpotasemia grave / circunstancias especiales · Máx. 1000 mg',

      detalle:
        'La regla utilizada corresponde a 20 mg/kg con máximo de 1000 mg. El calcio no se utiliza rutinariamente en todo paro pediátrico; se reserva para circunstancias especiales como hiperpotasemia, hipocalcemia o intoxicación por bloqueadores de canales de calcio. La aplicación conserva la preparación institucional diluida al medio a 50 mg/ml.',

      fuente:
        'Hoja de PARO + AHA / AAP 2025',
    };
  }

  // ==================================================
  // GLUCONATO DE CALCIO
  // ==================================================

  if (
    nombre === 'Gluconato de Ca 10%'
  ) {
    return {
      resumen:
        'Uso de referencia: hipocalcemia >1 mes · 50 mg/kg · Máx. institucional 2500 mg',

      detalle:
        'La regla institucional utiliza 50 mg/kg. En pacientes pediátricos mayores de 1 mes, la ficha oficial describe un rango de 29 a 60 mg/kg para tratamiento de hipocalcemia. La preparación institucional está diluida al medio a 50 mg/ml. En neonatos existen pautas diferentes, por lo que esta regla no debe considerarse universal para todas las edades.',

      fuente:
        'Hoja de PARO + DailyMed / FDA',
    };
  }

  // ==================================================
  // FENITOÍNA
  // ==================================================

  if (
    nombre === 'Fenitoína'
  ) {
    return {
      resumen:
        'Convulsión aguda · 20 mg/kg · Máx. 2000 mg · Monitorización cardíaca',

      detalle:
        'Uso de referencia como tratamiento de segunda línea en convulsión aguda pediátrica. Administrar por vía IV/IO utilizando solución fisiológica 0,9%. La concentración final debe ser de 5 mg/ml o mayor. Velocidad de referencia: 1 mg/kg/min, con máximo de 50 mg/min. Evitar soluciones con glucosa por riesgo de precipitación.',

      fuente:
        'Hoja de PARO + Royal Children’s Hospital',
    };
  }

  // ==================================================
  // FENOBARBITAL
  // ==================================================

  if (
    nombre === 'Fenobarbital'
  ) {
    return {
      resumen:
        'Convulsión aguda · 20 mg/kg · Máx. 1000 mg · Infusión ≥ 30 min',

      detalle:
        'Uso de referencia como tratamiento de segunda línea en convulsión aguda pediátrica. Administrar 20 mg/kg IV/IO, con máximo de 1000 mg. Diluir a una concentración final de 20 mg/ml o menor. La aplicación utiliza 10 mg/ml como concentración de referencia. Infundir durante 30 minutos o más, con velocidad máxima de 1 mg/kg/min. Requiere monitorización cardíaca y vigilancia respiratoria.',

      fuente:
        'Hoja de PARO + Royal Children’s Hospital',
    };
  }

  // ==================================================
  // GLUCOSA 10%
  // ==================================================

  if (
    nombre === 'Glucosa 10%'
  ) {
    return {
      resumen:
        'Hipoglicemia grave · 0,2 g/kg · Equivale a 2 ml/kg',

      detalle:
        'Uso de referencia para hipoglicemia grave pediátrica. La aplicación utiliza Glucosa 10% a 0,2 g/kg, equivalente a 2 ml/kg IV/IO. La Hoja de PARO original registraba Glucosa 30% a 1 ml/kg; la regla fue actualizada después de contrastarla con referencias pediátricas externas.',

      fuente:
        'Hoja de PARO + guías pediátricas externas',
    };
  }

  // ==================================================
  // VERAPAMILO
  // ==================================================

  if (
    nombre === 'Verapamilo'
  ) {
    return {
      resumen:
        'TSV refractaria · Consulta experta · Máx. inicial 5 mg',

      detalle:
        'No es el tratamiento farmacológico inicial de la TSV pediátrica. Adenosina continúa siendo la opción inicial. Verapamilo puede considerarse en casos seleccionados y refractarios bajo evaluación experta. Administrar IV lentamente durante al menos 2 minutos con monitorización continua de ECG y presión arterial. Precaución extrema en neonatos y lactantes por riesgo de deterioro hemodinámico grave.',

      fuente:
        'Hoja de PARO + AHA / AAP 2025 + DailyMed',
    };
  }

  // ==================================================
  // BICARBONATO DE SODIO
  // ==================================================

  if (
    nombre === 'Bicarbonato 8,4%'
  ) {
    return {
      resumen:
        '⚠ NO uso rutinario en paro · Solo circunstancias especiales',

      detalle:
        'La administración rutinaria de bicarbonato no está recomendada durante el paro cardíaco pediátrico. La regla institucional de 1 mEq/kg se conserva como referencia para circunstancias especiales, como hiperpotasemia o toxicidad por bloqueadores de canales de sodio. La dosis y concentración pueden variar según edad e indicación clínica.',

      fuente:
        'Hoja de PARO + AHA / AAP 2025',
    };
  }

  // ==================================================
  // NEOSTIGMINA
  // ==================================================

  if (
    nombre === 'Neostigmina'
  ) {
    return {
      resumen:
        'Reversión bloqueo neuromuscular · 0,05 mg/kg · Requiere anticolinérgico',

      detalle:
        'La regla institucional utiliza 0,05 mg/kg IV, dentro del rango oficial de 0,03–0,07 mg/kg. La dosis debe individualizarse según la profundidad del bloqueo y la respuesta al TOF. Administrar atropina o glicopirrolato antes o concomitantemente para reducir el riesgo de bradicardia.',

      fuente:
        'Hoja de PARO + DailyMed / FDA',
    };
  }

  // ==================================================
  // ATRACURIUM
  // ==================================================

  if (
    nombre === 'Atracurium'
  ) {
    return {
      resumen:
        'Bloqueo neuromuscular · 0,4 mg/kg · Requiere ventilación y sedación',

      detalle:
        'Dosis de referencia de 0,4 mg/kg IV. Debe individualizarse según edad, técnica anestésica y monitorización neuromuscular mediante TOF. Atracurium produce parálisis y debe administrarse únicamente después de inducir inconsciencia y cuando exista capacidad inmediata de ventilación.',

      fuente:
        'Hoja de PARO + DailyMed / FDA',
    };
  }

  return null;
}

// ==================================================
// TIPOS AUXILIARES
// ==================================================

type ResultadoAdenosina =
  ReturnType<
    typeof calcularAdenosinaTsv
  >;

type ResultadoAmiodarona =
  ReturnType<
    typeof calcularAmiodaronaParo
  >;

type ResultadoMidazolam =
  ReturnType<
    typeof calcularMidazolamConvulsion
  >;

// ==================================================
// ALERTA DE ALERGIA
// ==================================================

function AlertaAlergia() {

  return (
    <View
      style={
        styles.alertaAlergia
      }
    >

      <Text
        style={
          styles.alertaAlergiaTitulo
        }
      >
        ⚠ ALERGIA REGISTRADA
      </Text>

      <Text
        style={
          styles.alertaAlergiaTexto
        }
      >
        El paciente tiene registrada
        una alergia declarada a este
        medicamento.
      </Text>

      <Text
        style={
          styles.alertaAlergiaDetalle
        }
      >
        Verificar antes de su
        administración.
      </Text>

    </View>
  );
}

// ==================================================
// BLOQUE DE DOSIS SECUENCIAL
// ==================================================

function BloqueDosisSecuencia({
  titulo,
  dosisMg,
  volumenMl,
  dosisMgKg,
  maximoMg,
  maximoAplicado,
}: {
  titulo: string;
  dosisMg: number;
  volumenMl: number;
  dosisMgKg: number;
  maximoMg: number;
  maximoAplicado: boolean;
}) {

  return (
    <View
      style={
        styles.dosisSecuencia
      }
    >

      <Text
        style={
          styles.dosisSecuenciaTitulo
        }
      >
        {titulo}
      </Text>

      <Text
        style={
          styles.dosisSecuenciaValor
        }
      >
        {
          dosisMg.toFixed(
            2
          )
        } mg
      </Text>

      <View
        style={
          styles.volumenSecuencia
        }
      >

        <Text
          style={
            styles.volumenSecuenciaEtiqueta
          }
        >
          VOLUMEN
        </Text>

        <Text
          style={
            styles.volumenSecuenciaValor
          }
        >
          {
            volumenMl.toFixed(
              2
            )
          } ml
        </Text>

      </View>

      <Text
        style={
          styles.dosisSecuenciaDetalle
        }
      >
        {dosisMgKg} mg/kg
        {' · '}
        Máx. {maximoMg} mg
      </Text>

      {
        maximoAplicado &&
        (
          <Text
            style={
              styles.maximoAplicado
            }
          >
            Máximo aplicado
          </Text>
        )
      }

    </View>
  );
}

// ==================================================
// AMIODARONA
// ==================================================

function TarjetaAmiodarona({
  resultado,
  medicamento,
}: {
  resultado: ResultadoAmiodarona;
  medicamento: ResultadoMedicamento;
}) {

  return (
    <>

      <Text
        style={
          styles.indicacionClinica
        }
      >
        FV / TV SIN PULSO REFRACTARIA
      </Text>

      <BloqueDosisSecuencia
        titulo="DOSIS INICIAL"
        dosisMg={
          resultado
            .dosisInicial
            .dosisFinalMg
        }
        volumenMl={
          resultado
            .dosisInicial
            .volumenMl
        }
        dosisMgKg={
          resultado
            .dosisInicial
            .dosisMgKg
        }
        maximoMg={
          resultado
            .dosisInicial
            .dosisMaximaMg
        }
        maximoAplicado={
          resultado
            .dosisInicial
            .limitadaPorMaximo
        }
      />

      <BloqueDosisSecuencia
        titulo="2ª DOSIS — SI ES NECESARIA"
        dosisMg={
          resultado
            .segundaDosis
            .dosisFinalMg
        }
        volumenMl={
          resultado
            .segundaDosis
            .volumenMl
        }
        dosisMgKg={
          resultado
            .segundaDosis
            .dosisMgKg
        }
        maximoMg={
          resultado
            .segundaDosis
            .dosisMaximaMg
        }
        maximoAplicado={
          resultado
            .segundaDosis
            .limitadaPorMaximo
        }
      />

      <BloqueDosisSecuencia
        titulo="3ª DOSIS — SI ES NECESARIA"
        dosisMg={
          resultado
            .terceraDosis
            .dosisFinalMg
        }
        volumenMl={
          resultado
            .terceraDosis
            .volumenMl
        }
        dosisMgKg={
          resultado
            .terceraDosis
            .dosisMgKg
        }
        maximoMg={
          resultado
            .terceraDosis
            .dosisMaximaMg
        }
        maximoAplicado={
          resultado
            .terceraDosis
            .limitadaPorMaximo
        }
      />

      <View
        style={
          styles.administracionUrgente
        }
      >

        <Text
          style={
            styles.administracionUrgenteVia
          }
        >
          IV / IO
        </Text>

        <Text
          style={
            styles.administracionUrgenteTexto
          }
        >
          BOLO EN PARO CARDÍACO
        </Text>

      </View>

      <Text
        style={
          styles.detalle
        }
      >
        Preparación registrada:{' '}
        {
          medicamento.preparacion
        }
      </Text>

      <Text
        style={
          styles.detalle
        }
      >
        Concentración del fármaco:{' '}
        {
          resultado
            .concentracionMgMl
        } mg/ml
      </Text>

      <Text
        style={
          styles.fuenteCompacta
        }
      >
        Fuente: AHA / AAP 2025
      </Text>

    </>
  );
}

// ==================================================
// ADENOSINA
// ==================================================

function TarjetaAdenosina({
  resultado,
}: {
  resultado: ResultadoAdenosina;
}) {

  return (
    <>

      <Text
        style={
          styles.indicacionClinica
        }
      >
        TAQUICARDIA SUPRAVENTRICULAR
      </Text>

      <BloqueDosisSecuencia
        titulo="1ª DOSIS"
        dosisMg={
          resultado
            .primeraDosis
            .dosisFinalMg
        }
        volumenMl={
          resultado
            .primeraDosis
            .volumenMl
        }
        dosisMgKg={
          resultado
            .primeraDosis
            .dosisMgKg
        }
        maximoMg={
          resultado
            .primeraDosis
            .dosisMaximaMg
        }
        maximoAplicado={
          resultado
            .primeraDosis
            .limitadaPorMaximo
        }
      />

      <BloqueDosisSecuencia
        titulo="2ª DOSIS — SI ES NECESARIA"
        dosisMg={
          resultado
            .segundaDosis
            .dosisFinalMg
        }
        volumenMl={
          resultado
            .segundaDosis
            .volumenMl
        }
        dosisMgKg={
          resultado
            .segundaDosis
            .dosisMgKg
        }
        maximoMg={
          resultado
            .segundaDosis
            .dosisMaximaMg
        }
        maximoAplicado={
          resultado
            .segundaDosis
            .limitadaPorMaximo
        }
      />

      <View
        style={
          styles.administracionUrgente
        }
      >

        <Text
          style={
            styles.administracionUrgenteVia
          }
        >
          {resultado.via}
        </Text>

        <Text
          style={
            styles.administracionUrgenteTexto
          }
        >
          BOLO RÁPIDO + FLUSH
        </Text>

      </View>

      <Text
        style={
          styles.fuenteCompacta
        }
      >
        Fuente: AHA / AAP 2025
      </Text>

    </>
  );
}

// ==================================================
// BLOQUE MIDAZOLAM
// ==================================================

function BloqueViaMidazolam({
  resultado,
}: {
  resultado: ResultadoMidazolam;
}) {

  return (
    <View
      style={
        styles.viaMidazolam
      }
    >

      <Text
        style={
          styles.viaMidazolamTitulo
        }
      >
        {resultado.etiquetaVia}
      </Text>

      <Text
        style={
          styles.viaMidazolamDosis
        }
      >
        {
          resultado
            .dosisFinalMg
            .toFixed(
              2
            )
        } mg
      </Text>

      <Text
        style={
          styles.viaMidazolamDetalle
        }
      >
        {
          resultado.dosisMgKg
        } mg/kg
        {' · '}
        Máx. {
          resultado.dosisMaximaMg
        } mg
      </Text>

      {
        resultado
          .limitadaPorMaximo &&
        (
          <Text
            style={
              styles.maximoAplicado
            }
          >
            Máximo aplicado
          </Text>
        )
      }

    </View>
  );
}

// ==================================================
// MIDAZOLAM
// ==================================================

function TarjetaMidazolam({
  iv,
  noIv,
}: {
  iv: ResultadoMidazolam;
  noIv: ResultadoMidazolam;
}) {

  return (
    <>

      <Text
        style={
          styles.indicacionClinica
        }
      >
        CONVULSIÓN AGUDA
      </Text>

      <BloqueViaMidazolam
        resultado={
          iv
        }
      />

      <BloqueViaMidazolam
        resultado={
          noIv
        }
      />

      <Text
        style={
          styles.midazolamNota
        }
      >
        Seleccionar la vía
        correspondiente antes
        de administrar.
      </Text>

    </>
  );
}

// ==================================================
// MEDICAMENTO GENERAL
// ==================================================

function TarjetaMedicamentoGeneral({
  medicamento,
  referenciaClinica,
  referenciaAbierta,
  onToggleReferencia,
}: {
  medicamento: ResultadoMedicamento;
  referenciaClinica:
    ReferenciaClinicaMedicamento | null;
  referenciaAbierta: boolean;
  onToggleReferencia: () => void;
}) {

  return (
    <>

      <Text
        style={
          styles.dosisEtiqueta
        }
      >
        DOSIS CALCULADA
      </Text>

      <Text
        style={
          styles.dosisPrincipal
        }
      >
        {
          medicamento
            .dosisTotal
            .toFixed(
              3
            )
        }{' '}
        {
          medicamento.unidad
        }
      </Text>

      <View
        style={
          styles.volumenContainer
        }
      >

        <Text
          style={
            styles.volumenEtiqueta
          }
        >
          VOLUMEN
        </Text>

        <Text
          style={
            styles.volumen
          }
        >
          {
            medicamento
              .volumenMl
              .toFixed(
                2
              )
          } ml
        </Text>

      </View>

      <Text
        style={
          styles.detalle
        }
      >
        Dosis:{' '}
        {
          medicamento.dosisPorKg
        }{' '}
        {
          medicamento.unidad
        }
        /kg
      </Text>

      <Text
        style={
          styles.detalle
        }
      >
        Preparación:{' '}
        {
          medicamento.preparacion
        }
      </Text>

      <Text
        style={
          styles.detalle
        }
      >
        Concentración:{' '}
        {
          medicamento.concentracion
        }{' '}
        {
          medicamento.unidad
        }
        /ml
      </Text>

      {
        referenciaClinica &&
        (
          <View
            style={
              styles.verificacionContainer
            }
          >

            <Text
              style={
                styles.verificacionTexto
              }
            >
              {
                referenciaClinica.resumen
              }
            </Text>

            <Pressable
              style={
                styles.botonReferencia
              }
              onPress={
                onToggleReferencia
              }
            >

              <Text
                style={
                  styles.botonReferenciaTexto
                }
              >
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
                <View
                  style={
                    styles.referenciaDetalle
                  }
                >

                  <Text
                    style={
                      styles.referenciaDetalleTexto
                    }
                  >
                    {
                      referenciaClinica.detalle
                    }
                  </Text>

                  <Text
                    style={
                      styles.referenciaFuente
                    }
                  >
                    Fuente:{' '}
                    {
                      referenciaClinica.fuente
                    }
                  </Text>

                </View>
              )
            }

          </View>
        )
      }

      {
        medicamento
          .requiereConfirmacionUnidad &&
        (
          <Text
            style={
              styles.advertenciaClinica
            }
          >
            ⚠ Unidad reproducida desde
            la Hoja de PARO.
            Requiere confirmación.
          </Text>
        )
      }

      {
        medicamento.observacion &&
        (
          <Text
            style={
              styles.observacion
            }
          >
            {
              medicamento.observacion
            }
          </Text>
        )
      }

    </>
  );
}

// ==================================================
// PANTALLA
// ==================================================

export default function MedicamentosScreen() {

  const parametros =
    useLocalSearchParams<{
      peso?: string | string[];
      origenPeso?: OrigenPeso;
      alergias?: string | string[];
      fuentePeso?: string | string[];
      moduloEquipamiento?: string | string[];
      moduloMedicamentos?: string | string[];
      moduloInfusiones?: string | string[];
    }>();

  const peso =
    obtenerPesoDesdeParametro(
      parametros.peso
    );

  const origenPeso:
    OrigenPeso =
      parametros.origenPeso ??
      'medido';

  const fuentePeso =
    Array.isArray(
      parametros.fuentePeso
    )
      ? parametros.fuentePeso[0]
      : parametros.fuentePeso;

  const moduloEquipamientoVisitado =
    (
      Array.isArray(
        parametros.moduloEquipamiento
      )
        ? parametros.moduloEquipamiento[0]
        : parametros.moduloEquipamiento
    ) ===
    '1';

  const moduloMedicamentosVisitado =
    (
      Array.isArray(
        parametros.moduloMedicamentos
      )
        ? parametros.moduloMedicamentos[0]
        : parametros.moduloMedicamentos
    ) ===
    '1';

  const moduloInfusionesVisitado =
    (
      Array.isArray(
        parametros.moduloInfusiones
      )
        ? parametros.moduloInfusiones[0]
        : parametros.moduloInfusiones
    ) ===
    '1';

  const alergias =
    deserializarAlergias(
      parametros.alergias
    );

  const [
    busqueda,
    setBusqueda,
  ] =
    useState('');

  const [
    referenciaAbierta,
    setReferenciaAbierta,
  ] =
    useState<string | null>(
      null
    );

  if (
    peso === null
  ) {
    return (
      <PesoInvalidoScreen />
    );
  }

  const medicamentos =
    calcularMedicamentos(
      peso
    );

  const terminoBusqueda =
    busqueda
      .trim()
      .toLowerCase();

  const medicamentosFiltrados =
    medicamentos.filter(
      (
        medicamento
      ) =>
        medicamento.nombre
          .toLowerCase()
          .includes(
            terminoBusqueda
          )
    );

  return (
    <SafeAreaView
      style={
        styles.container
      }
    >

      <KeyboardAvoidingView
        style={
          styles.keyboardAvoiding
        }
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : 'height'
        }
        keyboardVerticalOffset={
          0
        }
      >

      <ScrollView
        contentContainerStyle={
          styles.contenido
        }
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={
          Platform.OS === 'ios'
            ? 'interactive'
            : 'on-drag'
        }
        showsVerticalScrollIndicator={
          false
        }
      >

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
            SOPORTE CLÍNICO
          </Text>

          <Text
            style={
              styles.titulo
            }
          >
            Medicamentos
          </Text>

          <Text
            style={
              styles.subtitulo
            }
          >
            Dosis y volúmenes calculados según el peso del paciente.
          </Text>
        </View>

        <PesoPacienteBanner
          pesoKg={
            peso
          }
          origenPeso={
            origenPeso
          }
        />

        <AccesosRapidosReanimacion
          peso={
            peso
          }
          origenPeso={
            origenPeso
          }
          alergias={
            alergias
          }
          moduloActivo="medicamentos"
          fuentePeso={
            fuentePeso
          }
          moduloEquipamientoVisitado={
            moduloEquipamientoVisitado ||
            false
          }
          moduloMedicamentosVisitado={
            moduloMedicamentosVisitado ||
            true
          }
          moduloInfusionesVisitado={
            moduloInfusionesVisitado ||
            false
          }
        />

        {
          alergias.length > 0 &&
          (
            <View
              style={
                styles.alergiasContainer
              }
            >

              <Text
                style={
                  styles.alergiasTitulo
                }
              >
                ⚠ Alergias declaradas
              </Text>

              <Text
                style={
                  styles.alergiasDescripcion
                }
              >
                Se marcarán coincidencias directas con medicamentos registrados.
              </Text>

              {
                alergias.map(
                  (
                    alergia,
                    indice
                  ) => (

                    <Text
                      key={
                        `${alergia}-${indice}`
                      }
                      style={
                        styles.alergiaNombre
                      }
                    >
                      • {alergia}
                    </Text>
                  )
                )
              }

              <Text
                style={
                  styles.alergiasNota
                }
              >
                Las dosis permanecen visibles. No se infieren alergias cruzadas.
              </Text>

            </View>
          )
        }

        <View
          style={
            styles.buscadorEncabezado
          }
        >
          <Text
            style={
              styles.buscadorTitulo
            }
          >
            Buscar medicamento
          </Text>

          <Text
            style={
              styles.buscadorDescripcion
            }
          >
            Filtra rápidamente la lista por nombre.
          </Text>
        </View>

        <TextInput
          style={
            styles.buscador
          }
          value={
            busqueda
          }
          onChangeText={
            setBusqueda
          }
          placeholder="Buscar medicamento..."
        />

        {
          medicamentosFiltrados.map(
            (
              medicamento
            ) => {

              const tieneAlergia =
                medicamentoTieneAlergia(
                  medicamento.nombre,
                  alergias
                );

              const referenciaClinica =
                obtenerReferenciaClinicaMedicamento(
                  medicamento.nombre
                );

              const estaReferenciaAbierta =
                referenciaAbierta ===
                medicamento.nombre;

              // ==================================================
              // AMIODARONA
              // ==================================================

              const esAmiodarona =
                medicamento.nombre ===
                'Amiodarona';

              const amiodarona =
                esAmiodarona
                  ? calcularAmiodaronaParo(
                      peso
                    )
                  : null;

              // ==================================================
              // ADENOSINA
              // ==================================================

              const esAdenosina =
                medicamento.nombre ===
                'Adenosina';

              const adenosina =
                esAdenosina
                  ? calcularAdenosinaTsv(
                      peso
                    )
                  : null;

              // ==================================================
              // MIDAZOLAM
              // ==================================================

              const esMidazolam =
                medicamento.nombre ===
                'Midazolam';

              const midazolamIv =
                esMidazolam
                  ? calcularMidazolamConvulsion(
                      peso,
                      'iv-im-io'
                    )
                  : null;

              const midazolamNoIv =
                esMidazolam
                  ? calcularMidazolamConvulsion(
                      peso,
                      'bucal-intranasal'
                    )
                  : null;

              // ==================================================
              // FLUMAZENIL
              // ==================================================

              const esFlumazenil =
                medicamento.nombre ===
                'Flumazenil';

              if (
                esFlumazenil
              ) {
                return (
                  <View
                    key={
                      medicamento.nombre
                    }
                  >

                    {
                      tieneAlergia &&
                      (
                        <AlertaAlergia />
                      )
                    }

                    <TarjetaFlumazenil
                      pesoKg={
                        peso
                      }
                    />

                  </View>
                );
              }

              // ==================================================
              // MORFINA
              // ==================================================

              const esMorfina =
                medicamento.nombre ===
                'Morfina';

              if (
                esMorfina
              ) {
                return (
                  <View
                    key={
                      medicamento.nombre
                    }
                  >

                    {
                      tieneAlergia &&
                      (
                        <AlertaAlergia />
                      )
                    }

                    <TarjetaMorfina
                      pesoKg={
                        peso
                      }
                    />

                  </View>
                );
              }

              // ==================================================
              // TARJETAS RESTANTES
              // ==================================================

              return (

                <View
                  key={
                    medicamento.nombre
                  }
                  style={[
                    styles.tarjeta,

                    tieneAlergia &&
                      styles.tarjetaConAlergia,
                  ]}
                >

                  <Text
                    style={
                      styles.nombre
                    }
                  >
                    {
                      medicamento.nombre
                    }
                  </Text>

                  {
                    tieneAlergia &&
                    (
                      <AlertaAlergia />
                    )
                  }

                  {
                    amiodarona
                      ? (
                        <TarjetaAmiodarona
                          resultado={
                            amiodarona
                          }
                          medicamento={
                            medicamento
                          }
                        />
                      )

                      : adenosina
                        ? (
                          <TarjetaAdenosina
                            resultado={
                              adenosina
                            }
                          />
                        )

                        : midazolamIv &&
                          midazolamNoIv
                          ? (
                            <TarjetaMidazolam
                              iv={
                                midazolamIv
                              }
                              noIv={
                                midazolamNoIv
                              }
                            />
                          )

                          : (
                            <TarjetaMedicamentoGeneral
                              medicamento={
                                medicamento
                              }
                              referenciaClinica={
                                referenciaClinica
                              }
                              referenciaAbierta={
                                estaReferenciaAbierta
                              }
                              onToggleReferencia={() =>
                                setReferenciaAbierta(
                                  estaReferenciaAbierta
                                    ? null
                                    : medicamento.nombre
                                )
                              }
                            />
                          )
                  }

                </View>
              );
            }
          )
        }

        {
          medicamentosFiltrados.length ===
            0 &&
          terminoBusqueda !==
            '' &&
          (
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
                medicamentos con ese
                nombre.
              </Text>

            </View>
          )
        }

        

      </ScrollView>

      </KeyboardAvoidingView>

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
        '#EEF2F6',
    },

    keyboardAvoiding: {
      flex: 1,
    },

    contenido: {
      paddingHorizontal: 18,
      paddingTop: 28,
      paddingBottom: 120,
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
    // ALERGIAS
    // ==================================================

    alergiasContainer: {
      backgroundColor:
        '#FFF7F6',
      borderWidth: 1,
      borderColor:
        '#ECC9C5',
      borderLeftWidth: 4,
      borderLeftColor:
        '#B42318',
      borderRadius: 14,
      padding: 13,
      marginBottom: 16,
    },

    alergiasTitulo: {
      fontSize: 14,
      fontWeight: '800',
      color: '#9A2C25',
    },

    alergiasDescripcion: {
      fontSize: 11,
      lineHeight: 16,
      color: '#9A2C25',
      marginTop: 3,
      marginBottom: 5,
    },

    alergiaNombre: {
      fontSize: 13,
      fontWeight: '800',
      color: '#9A2C25',
      marginTop: 2,
    },

    alergiasNota: {
      fontSize: 10,
      lineHeight: 15,
      color: '#A14C45',
      marginTop: 7,
    },

    // ==================================================
    // BUSCADOR
    // ==================================================

    buscadorEncabezado: {
      marginTop: 2,
      marginBottom: 8,
    },

    buscadorTitulo: {
      fontSize: 16,
      fontWeight: '800',
      color: '#17202A',
    },

    buscadorDescripcion: {
      fontSize: 10,
      lineHeight: 15,
      color: '#667085',
      marginTop: 2,
    },

    buscador: {
      backgroundColor:
        '#FFFFFF',
      borderWidth: 1,
      borderColor:
        '#D2DCE6',
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 14,
      color: '#17202A',
      marginBottom: 16,
    },

    // ==================================================
    // TARJETAS DE MEDICAMENTOS
    // ==================================================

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

    tarjetaConAlergia: {
      borderWidth: 1,
      borderLeftWidth: 5,
      borderColor:
        '#EDC5C1',
      borderLeftColor:
        '#B42318',
      backgroundColor:
        '#FFF9F8',
    },

    nombre: {
      fontSize: 18,
      fontWeight: '800',
      color: '#17202A',
    },

    dosisEtiqueta: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 0.6,
      color: '#667085',
      marginTop: 10,
    },

    dosisPrincipal: {
      fontSize: 27,
      fontWeight: '800',
      marginTop: 1,
      color: '#0F4C81',
    },

    volumenContainer: {
      backgroundColor:
        '#EDF5FC',
      borderRadius: 10,
      paddingHorizontal: 11,
      paddingVertical: 9,
      marginTop: 10,
      marginBottom: 7,
      borderLeftWidth: 3,
      borderLeftColor:
        '#1565C0',
    },

    volumenEtiqueta: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 0.5,
      color: '#1565C0',
    },

    volumen: {
      fontSize: 21,
      fontWeight: '800',
      color: '#0F4C81',
      marginTop: 1,
    },

    detalle: {
      fontSize: 11,
      lineHeight: 16,
      marginTop: 3,
      color: '#667085',
    },

    indicacionClinica: {
      alignSelf: 'flex-start',
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 0.5,
      color: '#1565C0',
      backgroundColor:
        '#E6F0FA',
      borderRadius: 20,
      paddingHorizontal: 8,
      paddingVertical: 4,
      marginTop: 7,
      marginBottom: 1,
    },

    // ==================================================
    // DOSIS SECUENCIALES
    // ==================================================

    dosisSecuencia: {
      backgroundColor:
        '#F8FAFC',
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
      borderRadius: 11,
      padding: 11,
      marginTop: 9,
    },

    dosisSecuenciaTitulo: {
      fontSize: 10,
      fontWeight: '800',
      color: '#667085',
      letterSpacing: 0.4,
    },

    dosisSecuenciaValor: {
      fontSize: 23,
      fontWeight: '800',
      color: '#0F4C81',
      marginTop: 3,
    },

    dosisSecuenciaDetalle: {
      fontSize: 11,
      lineHeight: 16,
      color: '#667085',
      marginTop: 5,
    },

    volumenSecuencia: {
      backgroundColor:
        '#EDF5FC',
      borderRadius: 9,
      paddingHorizontal: 9,
      paddingVertical: 7,
      marginTop: 7,
      borderLeftWidth: 3,
      borderLeftColor:
        '#1565C0',
    },

    volumenSecuenciaEtiqueta: {
      fontSize: 9,
      fontWeight: '800',
      color: '#1565C0',
      letterSpacing: 0.4,
    },

    volumenSecuenciaValor: {
      fontSize: 19,
      fontWeight: '800',
      color: '#0F4C81',
      marginTop: 1,
    },

    administracionUrgente: {
      backgroundColor:
        '#FFF8E7',
      borderRadius: 9,
      padding: 9,
      marginTop: 10,
      borderLeftWidth: 4,
      borderLeftColor:
        '#D8A600',
    },

    administracionUrgenteVia: {
      fontSize: 10,
      fontWeight: '800',
      color: '#7A5700',
    },

    administracionUrgenteTexto: {
      fontSize: 12,
      fontWeight: '800',
      color: '#7A5700',
      marginTop: 2,
    },

    fuenteCompacta: {
      fontSize: 9,
      lineHeight: 14,
      color: '#8A939D',
      marginTop: 7,
    },

    // ==================================================
    // MIDAZOLAM
    // ==================================================

    viaMidazolam: {
      backgroundColor:
        '#F8FAFC',
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
      borderRadius: 11,
      padding: 11,
      marginTop: 9,
      borderLeftWidth: 3,
      borderLeftColor:
        '#6A9BC4',
    },

    viaMidazolamTitulo: {
      fontSize: 12,
      fontWeight: '800',
      color: '#344054',
    },

    viaMidazolamDosis: {
      fontSize: 22,
      fontWeight: '800',
      color: '#0F4C81',
      marginTop: 2,
    },

    viaMidazolamDetalle: {
      fontSize: 11,
      lineHeight: 16,
      color: '#667085',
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

    midazolamNota: {
      fontSize: 10,
      lineHeight: 15,
      color: '#667085',
      marginTop: 8,
    },

    // ==================================================
    // REFERENCIAS Y VERIFICACIONES
    // ==================================================

    verificacionContainer: {
      marginTop: 11,
      borderTopWidth: 1,
      borderTopColor:
        '#E7EBEF',
      paddingTop: 10,
    },

    verificacionTexto: {
      fontSize: 11,
      fontWeight: '700',
      color: '#2E6B3E',
      lineHeight: 16,
    },

    botonReferencia: {
      alignSelf: 'flex-start',
      marginTop: 7,
      paddingVertical: 5,
      paddingHorizontal: 9,
      borderRadius: 20,
      borderWidth: 1,
      borderColor:
        '#9EBAD3',
      backgroundColor:
        '#F7FAFD',
    },

    botonReferenciaTexto: {
      fontSize: 9,
      fontWeight: '800',
      color: '#0F4C81',
    },

    referenciaDetalle: {
      backgroundColor:
        '#F8FAFC',
      borderRadius: 9,
      padding: 9,
      marginTop: 8,
      borderLeftWidth: 3,
      borderLeftColor:
        '#9EBAD3',
    },

    referenciaDetalleTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#59636E',
    },

    referenciaFuente: {
      fontSize: 9,
      lineHeight: 14,
      color: '#8A939D',
      marginTop: 6,
      fontWeight: '600',
    },

    // ==================================================
    // ALERTA ALERGIA
    // ==================================================

    alertaAlergia: {
      backgroundColor:
        '#FFF1F0',
      borderRadius: 9,
      borderLeftWidth: 4,
      borderLeftColor:
        '#B42318',
      padding: 9,
      marginTop: 8,
      marginBottom: 4,
    },

    alertaAlergiaTitulo: {
      fontSize: 11,
      fontWeight: '800',
      color: '#9A2C25',
    },

    alertaAlergiaTexto: {
      fontSize: 10,
      lineHeight: 15,
      color: '#9A2C25',
      marginTop: 2,
    },

    alertaAlergiaDetalle: {
      fontSize: 10,
      lineHeight: 15,
      fontWeight: '800',
      color: '#9A2C25',
      marginTop: 3,
    },

    advertenciaClinica: {
      fontSize: 10,
      lineHeight: 15,
      fontWeight: '700',
      marginTop: 7,
      color: '#7A5700',
      backgroundColor:
        '#FFF8E7',
      borderRadius: 8,
      padding: 8,
    },

    observacion: {
      fontSize: 10,
      lineHeight: 15,
      color: '#7A8490',
      marginTop: 8,
    },

    // ==================================================
    // SIN RESULTADOS
    // ==================================================

    sinResultados: {
      backgroundColor:
        '#FFFFFF',
      borderRadius: 14,
      padding: 15,
      marginBottom: 12,
      borderWidth: 1,
      borderColor:
        '#DCE3EA',
    },

    sinResultadosTexto: {
      fontSize: 12,
      lineHeight: 17,
      color: '#667085',
    },

    // ==================================================
    // NAVEGACIÓN
    // ==================================================

  });
