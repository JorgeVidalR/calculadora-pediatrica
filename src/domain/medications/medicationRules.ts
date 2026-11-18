export interface ResultadoMedicamento {
  nombre: string;
  dosisPorKg: number;
  unidad: string;
  preparacion: string;
  concentracion: number;
  dosisTotal: number;
  volumenMl: number;
  observacion?: string;
  requiereConfirmacionUnidad?: boolean;
}

function calcularVolumen(
  dosisTotal: number,
  concentracion: number
): number {
  return dosisTotal / concentracion;
}

export function calcularMedicamentos(
  pesoKg: number
): ResultadoMedicamento[] {

  const medicamentos: ResultadoMedicamento[] = [];

  // ==================================================
  // ATROPINA
  // ==================================================
  //
  // Uso de referencia:
  // Bradicardia pediátrica con compromiso
  // cardiopulmonar asociada a aumento del
  // tono vagal o bloqueo AV.
  //
  // AHA / AAP 2025:
  // 0,02 mg/kg IV/IO.
  // Mínimo: 0,1 mg.
  // Máximo por dosis: 0,5 mg.
  // Puede repetirse una vez.
  //
  // IMPORTANTE:
  // La dosis mínima de 0,1 mg corresponde
  // a esta indicación de bradicardia.
  // Para premedicación de intubación,
  // AHA 2025 no establece dosis mínima.
  // ==================================================

  const dosisAtropinaCalculada =
    pesoKg * 0.02;

  const dosisAtropina =
    Math.min(
      Math.max(
        dosisAtropinaCalculada,
        0.1
      ),
      0.5
    );

  medicamentos.push({
    nombre: 'Atropina',
    dosisPorKg: 0.02,
    unidad: 'mg',
    preparacion: '1 ml + 9 ml S.F.',
    concentracion: 0.1,
    dosisTotal: dosisAtropina,
    volumenMl: calcularVolumen(
      dosisAtropina,
      0.1
    ),
    observacion:
      'Bradicardia por aumento del tono vagal o bloqueo AV: mínimo 0,1 mg, máximo 0,5 mg por dosis. Puede repetirse una vez.',
  });

  // ==================================================
  // ADENOSINA
  // ==================================================

  const dosisAdenosina =
    pesoKg * 0.1;

  medicamentos.push({
    nombre: 'Adenosina',
    dosisPorKg: 0.1,
    unidad: 'mg',
    preparacion: 'No requiere',
    concentracion: 3,
    dosisTotal: dosisAdenosina,
    volumenMl: calcularVolumen(
      dosisAdenosina,
      3
    ),
  });

  // ==================================================
  // AMIODARONA
  // ==================================================

  const dosisAmiodarona =
    pesoKg > 60
      ? 300
      : pesoKg * 5;

  medicamentos.push({
    nombre: 'Amiodarona',
    dosisPorKg: 5,
    unidad: 'mg',
    preparacion: '30 ml de SG5%',
    concentracion: 5,
    dosisTotal: dosisAmiodarona,
    volumenMl: calcularVolumen(
      dosisAmiodarona,
      5
    ),
    observacion:
      'Dosis máxima según Excel: 300 mg.',
  });

    // ==================================================
  // ATRACURIUM
  // ==================================================
  //
  // Uso de referencia:
  // Bloqueo neuromuscular para facilitar
  // intubación no emergente / procedimientos
  // bajo anestesia.
  //
  // Ficha oficial:
  //
  // Pacientes ≥ 2 años:
  // dosis inicial habitual 0,4–0,5 mg/kg IV.
  //
  // Lactantes 1 mes a < 2 años:
  // 0,3–0,4 mg/kg bajo anestesia con halotano.
  //
  // Debido a que la aplicación no siempre
  // conoce la edad del paciente, se utiliza
  // 0,4 mg/kg como dosis de referencia.
  //
  // IMPORTANTE:
  // Esta dosis NO debe considerarse universal.
  // Individualizar según edad, anestesia,
  // condición clínica y monitorización TOF.
  //
  // La antigua regla institucional de
  // 0,6 mg/kg se elimina porque está por
  // encima de la dosis inicial habitual y
  // puede aumentar la liberación de histamina
  // y los efectos hemodinámicos.
  //
  // Atracurium produce PARÁLISIS.
  // Administrar únicamente después de inducir
  // inconsciencia y con capacidad inmediata
  // de ventilación.
  //
  // Vía: IV.
  //
  // Concentración:
  // 10 mg/ml.
  // ==================================================

  const dosisAtracurium =
    pesoKg * 0.4;

  medicamentos.push({
    nombre: 'Atracurium',
    dosisPorKg: 0.4,
    unidad: 'mg',
    preparacion:
      'Sin diluir · IV · requiere sedación/anestesia y soporte ventilatorio',
    concentracion: 10,
    dosisTotal: dosisAtracurium,
    volumenMl: calcularVolumen(
      dosisAtracurium,
      10
    ),
    observacion:
      'Bloqueo neuromuscular. Dosis de referencia: 0,4 mg/kg IV. Individualizar según edad, anestesia y monitorización TOF. Produce parálisis: administrar solo tras inducir inconsciencia y con capacidad inmediata de ventilación. No utilizar como regla universal de intubación rápida.',
  });

    // ==================================================
  // BICARBONATO DE SODIO 8,4%
  // ==================================================
  //
  // IMPORTANTE:
  // NO se recomienda su administración rutinaria
  // durante el paro cardíaco pediátrico.
  //
  // AHA / AAP 2025:
  // Considerar únicamente en circunstancias
  // especiales, por ejemplo:
  //
  // - Hiperpotasemia.
  // - Toxicidad por bloqueadores de canales
  //   de sodio.
  //
  // La dosis depende de la indicación clínica.
  //
  // Regla institucional conservada:
  // 1 mEq/kg.
  //
  // Preparación institucional:
  // Diluido al medio -> 0,5 mEq/ml.
  //
  // Esta regla NO debe interpretarse como una
  // pauta universal para todas las indicaciones.
  // ==================================================

  const dosisBicarbonato =
    pesoKg * 1;

  medicamentos.push({
    nombre: 'Bicarbonato 8,4%',
    dosisPorKg: 1,
    unidad: 'mEq',
    preparacion:
      'Preparación institucional: diluido al medio',
    concentracion: 0.5,
    dosisTotal: dosisBicarbonato,
    volumenMl: calcularVolumen(
      dosisBicarbonato,
      0.5
    ),
    observacion:
      'No administrar rutinariamente en paro cardíaco pediátrico. Regla institucional de referencia: 1 mEq/kg. Considerar solo en circunstancias especiales, como hiperpotasemia o toxicidad por bloqueadores de canales de sodio. La dosis y preparación pueden variar según indicación y edad.',
  });

  // ==================================================
  // CLORURO DE CALCIO 10%
  // ==================================================
  //
  // Uso de referencia:
  // Estabilización miocárdica en hiperpotasemia grave
  // y otras circunstancias especiales indicadas.
  //
  // Dosis:
  // 20 mg/kg.
  //
  // Máximo:
  // 1000 mg.
  //
  // La Hoja de PARO institucional utiliza
  // una preparación diluida al medio:
  // 50 mg/ml.
  //
  // IMPORTANTE:
  // El calcio NO se administra rutinariamente
  // en todo paro pediátrico.
  // ==================================================

  const dosisCloruroCalcio =
    Math.min(
      pesoKg * 20,
      1000
    );

  const volumenCloruroCalcio =
    calcularVolumen(
      dosisCloruroCalcio,
      50
    );

  medicamentos.push({
    nombre: 'Cloruro de Ca 10%',
    dosisPorKg: 20,
    unidad: 'mg',
    preparacion: 'Diluido al medio',
    concentracion: 50,
    dosisTotal: dosisCloruroCalcio,
    volumenMl: volumenCloruroCalcio,
    observacion:
      'Uso de referencia: hiperpotasemia grave / circunstancias especiales. Máximo 1000 mg. No es de uso rutinario en paro pediátrico. Preparación institucional diluida al medio.',
  });

    // ==================================================
  // DIAZEPAM
  // ==================================================
  //
  // Uso de referencia:
  // Convulsión aguda pediátrica.
  //
  // Royal Children's Hospital:
  // 0,3 mg/kg IV/IO.
  // Máximo: 10 mg.
  //
  // IMPORTANTE:
  // La ficha oficial de Diazepam inyectable
  // indica no mezclar ni diluir con otras
  // soluciones en jeringa o recipiente
  // de infusión.
  //
  // Concentración de referencia:
  // 5 mg/ml.
  // ==================================================

  const dosisDiazepamCalculada =
    pesoKg * 0.3;

  const dosisDiazepam =
    Math.min(
      dosisDiazepamCalculada,
      10
    );

  medicamentos.push({
    nombre: 'Diazepam',
    dosisPorKg: 0.3,
    unidad: 'mg',
    preparacion: 'Sin diluir',
    concentracion: 5,
    dosisTotal: dosisDiazepam,
    volumenMl: calcularVolumen(
      dosisDiazepam,
      5
    ),
    observacion:
      'Uso de referencia: convulsión aguda pediátrica IV/IO. 0,3 mg/kg, máximo 10 mg. Administrar lentamente. No diluir ni mezclar con otras soluciones.',
  });

    // ==================================================
  // FENITOÍNA
  // ==================================================
  //
  // Uso de referencia:
  // Convulsión aguda pediátrica,
  // tratamiento de segunda línea.
  //
  // Dosis:
  // 20 mg/kg IV/IO.
  //
  // Máximo:
  // 2000 mg.
  //
  // Administración:
  // S.F. 0,9%.
  // Concentración final: 5 mg/ml o mayor.
  //
  // Velocidad de referencia:
  // 1 mg/kg/min.
  // Máximo: 50 mg/min.
  //
  // Requiere monitorización cardíaca.
  //
  // Evitar soluciones con glucosa por
  // riesgo de precipitación.
  // ==================================================

  const dosisFenitoina =
    Math.min(
      pesoKg * 20,
      2000
    );

  medicamentos.push({
    nombre: 'Fenitoína',
    dosisPorKg: 20,
    unidad: 'mg',
    preparacion:
      'S.F. 0,9% · concentración final ≥ 5 mg/ml',
    concentracion: 5,
    dosisTotal: dosisFenitoina,
    volumenMl: calcularVolumen(
      dosisFenitoina,
      5
    ),
    observacion:
      'Convulsión aguda: segunda línea. 20 mg/kg IV/IO, máximo 2000 mg. El volumen mostrado corresponde a una concentración de referencia de 5 mg/ml. Administrar a 1 mg/kg/min, máximo 50 mg/min, con monitorización cardíaca. No usar soluciones con glucosa.',
  });

    // ==================================================
  // FENOBARBITAL
  // ==================================================
  //
  // Uso de referencia:
  // Convulsión aguda pediátrica,
  // tratamiento de segunda línea.
  //
  // Dosis:
  // 20 mg/kg IV/IO.
  //
  // Máximo:
  // 1000 mg.
  //
  // Preparación:
  // Concentración final de referencia:
  // 10 mg/ml.
  //
  // Esta concentración está dentro de la
  // recomendación de 20 mg/ml o menor.
  //
  // Administración:
  // Infundir durante 30 minutos o más.
  //
  // Velocidad máxima:
  // 1 mg/kg/min.
  //
  // Requiere monitorización cardíaca.
  // La administración rápida puede provocar
  // depresión respiratoria y colapso circulatorio.
  // ==================================================

  const dosisFenobarbital =
    Math.min(
      pesoKg * 20,
      1000
    );

  medicamentos.push({
    nombre: 'Fenobarbital',
    dosisPorKg: 20,
    unidad: 'mg',
    preparacion:
      'Diluir a concentración final de 10 mg/ml',
    concentracion: 10,
    dosisTotal: dosisFenobarbital,
    volumenMl: calcularVolumen(
      dosisFenobarbital,
      10
    ),
    observacion:
      'Convulsión aguda: segunda línea. 20 mg/kg IV/IO, máximo 1000 mg. Infundir durante 30 minutos o más, con velocidad máxima de 1 mg/kg/min. Requiere monitorización cardíaca y vigilancia respiratoria.',
  });

  // ==================================================
  // FENTANILO
  // ==================================================
  //
  // Hoja de PARO:
  // dosis = 2 x peso
  // preparación = diluido al medio
  // concentración final = 25
  //
  // La unidad "g" de la Hoja de PARO se corrige
  // a microgramos (mcg).
  //
  // La presentación habitual de fentanyl citrate
  // inyectable es 50 mcg/ml.
  //
  // Al diluir al medio:
  // 50 mcg/ml -> 25 mcg/ml.
  //
  // Fuente externa de verificación:
  // FDA / DailyMed.
  // ==================================================

  const dosisFentanilo =
    pesoKg * 2;

  medicamentos.push({
    nombre: 'Fentanilo',
    dosisPorKg: 2,
    unidad: 'mcg',
    preparacion: 'Diluido al medio',
    concentracion: 25,
    dosisTotal: dosisFentanilo,
    volumenMl: calcularVolumen(
      dosisFentanilo,
      25
    ),
    observacion:
      'Unidad corregida a mcg. La Hoja de PARO utiliza 2 mcg/kg y una concentración final de 25 mcg/ml al diluir al medio. La ficha oficial de Fentanilo inyectable utiliza dosis expresadas en mcg/kg y una presentación de 50 mcg/ml.',
  });

  // ==================================================
  // FLUMAZENIL
  // ==================================================

  const dosisFlumazenil =
    pesoKg * 0.01;

  medicamentos.push({
    nombre: 'Flumazenil',
    dosisPorKg: 0.01,
    unidad: 'mg',
    preparacion: 'No requiere',
    concentracion: 0.1,
    dosisTotal: dosisFlumazenil,
    volumenMl: calcularVolumen(
      dosisFlumazenil,
      0.1
    ),
  });

  // ==================================================
  // GLUCONATO DE CALCIO 10%
  // ==================================================
  //
  // Regla institucional:
  // 50 mg/kg.
  //
  // Referencia externa:
  // En pacientes pediátricos mayores de 1 mes,
  // la ficha oficial describe 29–60 mg/kg
  // para tratamiento de hipocalcemia.
  //
  // Máximo institucional conservado:
  // 2500 mg.
  //
  // Preparación institucional:
  // Diluido al medio -> 50 mg/ml.
  //
  // IMPORTANTE:
  // El volumen se calcula SIEMPRE desde
  // la dosis final y la concentración.
  //
  // NO existe límite artificial de 20 ml.
  //
  // Ejemplo:
  // 2500 mg / 50 mg/ml = 50 ml.
  //
  // No utilizar esta regla como dosis universal
  // para neonatos ni para todas las indicaciones
  // asociadas al calcio.
  // ==================================================

  const dosisGluconatoCalculada =
    pesoKg * 50;

  const dosisGluconato =
    Math.min(
      dosisGluconatoCalculada,
      2500
    );

  const volumenGluconato =
    calcularVolumen(
      dosisGluconato,
      50
    );

  medicamentos.push({
    nombre: 'Gluconato de Ca 10%',
    dosisPorKg: 50,
    unidad: 'mg',
    preparacion: 'Diluido al medio',
    concentracion: 50,
    dosisTotal: dosisGluconato,
    volumenMl: volumenGluconato,
    observacion:
      'Regla institucional: 50 mg/kg, máximo 2500 mg. Referencia compatible con tratamiento de hipocalcemia en pacientes pediátricos mayores de 1 mes. La preparación diluida al medio queda en 50 mg/ml.',
  });

    // ==================================================
  // GLUCOSA 10%
  // ==================================================
  //
  // Uso de referencia:
  // Hipoglicemia grave pediátrica.
  //
  // Dosis:
  // 0,2 g/kg.
  //
  // Equivalencia:
  // Glucosa 10% = 0,1 g/ml.
  //
  // 0,2 g/kg / 0,1 g/ml
  // = 2 ml/kg.
  //
  // Vía:
  // IV / IO.
  //
  // La Hoja de PARO original registraba:
  // Glucosa 30% a 1 ml/kg.
  //
  // Esta regla se actualiza a Glucosa 10%
  // a partir de guías pediátricas externas
  // actuales por seguridad y consistencia.
  // ==================================================

  const dosisGlucosaGramos =
    pesoKg * 0.2;

  const volumenGlucosaMl =
    calcularVolumen(
      dosisGlucosaGramos,
      0.1
    );

  medicamentos.push({
    nombre: 'Glucosa 10%',
    dosisPorKg: 0.2,
    unidad: 'g',
    preparacion:
      'Glucosa 10% · administración IV/IO',
    concentracion: 0.1,
    dosisTotal: dosisGlucosaGramos,
    volumenMl: volumenGlucosaMl,
    observacion:
      'Hipoglicemia grave pediátrica: 0,2 g/kg, equivalente a 2 ml/kg de Glucosa 10% IV/IO. La Hoja de PARO original registraba Glucosa 30% a 1 ml/kg; esta regla fue actualizada según referencias pediátricas externas.',
  });

  // ==================================================
  // KETAMINA
  // ==================================================

  const dosisKetamina =
    pesoKg * 2;

  medicamentos.push({
    nombre: 'Ketamina',
    dosisPorKg: 2,
    unidad: 'mg',
    preparacion: 'Sin diluir',
    concentracion: 50,
    dosisTotal: dosisKetamina,
    volumenMl: calcularVolumen(
      dosisKetamina,
      50
    ),
    observacion:
      'Regla reconstruida a partir de dosis/kg, concentración y valores mostrados en la nueva Hoja de PARO.',
  });

    // ==================================================
  // LIDOCAÍNA
  // ==================================================
  //
  // Uso de referencia:
  // FV / TV SIN PULSO refractaria
  // a desfibrilación.
  //
  // AHA / AAP 2025:
  // Lidocaína puede utilizarse como alternativa
  // a Amiodarona en FV/TV sin pulso refractaria.
  //
  // Dosis:
  // 1 mg/kg IV/IO.
  //
  // La AHA / AAP 2025 no establece un máximo
  // pediátrico específico para esta dosis.
  //
  // Preparación institucional:
  // 1 ml + 9 ml de S.F.
  //
  // Si se parte de Lidocaína 2%:
  // 20 mg/ml.
  //
  // 1 ml = 20 mg.
  // Volumen final = 10 ml.
  //
  // Concentración final:
  // 2 mg/ml.
  //
  // IMPORTANTE:
  // Esta regla corresponde al contexto de
  // reanimación por FV/TV sin pulso.
  // No representa todas las indicaciones
  // posibles de Lidocaína.
  // ==================================================

  const dosisLidocaina =
    pesoKg * 1;

  medicamentos.push({
    nombre: 'Lidocaína',
    dosisPorKg: 1,
    unidad: 'mg',
    preparacion:
      'Preparación institucional: 1 ml + 9 ml S.F.',
    concentracion: 2,
    dosisTotal: dosisLidocaina,
    volumenMl: calcularVolumen(
      dosisLidocaina,
      2
    ),
    observacion:
      'FV/TV sin pulso refractaria: 1 mg/kg IV/IO. Puede utilizarse como alternativa a Amiodarona durante el paro cardíaco pediátrico con ritmo desfibrilable refractario. La concentración de 2 mg/ml corresponde a la preparación institucional.',
  });

  // ==================================================
  // LORAZEPAM
  // ==================================================
  //
  // Uso de referencia:
  // Status epiléptico pediátrico.
  //
  // Dosis:
  // 0,1 mg/kg IV.
  //
  // Máximo:
  // 4 mg por dosis.
  //
  // Referencia clínica externa:
  // Children's Hospital of Philadelphia.
  //
  // La concentración de 2 mg/ml corresponde
  // a la preparación registrada en la Hoja de PARO.
  // ==================================================

  const dosisLorazepam =
    Math.min(
      pesoKg * 0.1,
      4
    );

  medicamentos.push({
    nombre: 'Lorazepam',
    dosisPorKg: 0.1,
    unidad: 'mg',
    preparacion: 'Sin diluir',
    concentracion: 2,
    dosisTotal: dosisLorazepam,
    volumenMl: calcularVolumen(
      dosisLorazepam,
      2
    ),
    observacion:
      'Máximo registrado para esta regla: 4 mg.',
  });

  // ==================================================
  // MIDAZOLAM
  // ==================================================

  const dosisMidazolam =
    pesoKg > 16.5
      ? 5
      : pesoKg * 0.3;

  medicamentos.push({
    nombre: 'Midazolam',
    dosisPorKg: 0.3,
    unidad: 'mg',
    preparacion: '3 ml + 12 ml S.F.',
    concentracion: 1,
    dosisTotal: dosisMidazolam,
    volumenMl: calcularVolumen(
      dosisMidazolam,
      1
    ),
    observacion:
      'Dosis máxima según Excel: 5 mg.',
  });

  // ==================================================
  // MORFINA
  // ==================================================

  const dosisMorfina =
    pesoKg * 0.1;

  medicamentos.push({
    nombre: 'Morfina',
    dosisPorKg: 0.1,
    unidad: 'mg',
    preparacion: '1 ml + 9 ml S.F.',
    concentracion: 1,
    dosisTotal: dosisMorfina,
    volumenMl: calcularVolumen(
      dosisMorfina,
      1
    ),
    observacion:
      'Regla reconstruida a partir de los parámetros y resultados de la nueva Hoja de PARO.',
  });

  // ==================================================
  // NALOXONA
  // ==================================================
  //
  // Hoja de PARO:
  // dosis = 10 x peso
  // concentración final = 40
  // preparación = 1 ml + 9 ml S.F.
  //
  // La unidad "g" se corrige a microgramos.
  //
  // 10 mcg/kg = 0,01 mg/kg.
  //
  // Presentación:
  // 0,4 mg/ml = 400 mcg/ml.
  //
  // Dilución:
  // 1 ml + 9 ml S.F.
  // 400 mcg / 10 ml = 40 mcg/ml.
  //
  // Fuente externa de verificación:
  // DailyMed.
  // ==================================================

  const dosisNaloxona =
    pesoKg > 40
      ? 400
      : pesoKg * 10;

  medicamentos.push({
    nombre: 'Naloxona',
    dosisPorKg: 10,
    unidad: 'mcg',
    preparacion: '1 ml + 9 ml S.F.',
    concentracion: 40,
    dosisTotal: dosisNaloxona,
    volumenMl: calcularVolumen(
      dosisNaloxona,
      40
    ),
    observacion:
      'Unidad corregida a mcg. 10 mcg/kg equivalen a 0,01 mg/kg, concordante con la dosis pediátrica inicial descrita para reversión de opioides. La concentración de 40 mcg/ml corresponde a diluir una presentación de 0,4 mg/ml en una relación 1:10. La Hoja de PARO mantiene un máximo de 400 mcg.',
  });

   // ==================================================
  // NEOSTIGMINA
  // ==================================================
  //
  // Uso:
  // Reversión del bloqueo neuromuscular
  // producido por bloqueadores no
  // despolarizantes.
  //
  // Ficha oficial:
  // Rango pediátrico:
  // 0,03 - 0,07 mg/kg IV.
  //
  // La dosis debe seleccionarse según:
  // - Bloqueador neuromuscular utilizado.
  // - Profundidad del bloqueo.
  // - Respuesta al TOF.
  //
  // Regla institucional conservada:
  // 0,05 mg/kg IV.
  //
  // Máximo:
  // No superar 0,07 mg/kg ni 5 mg totales.
  //
  // IMPORTANTE:
  // Debe administrarse un anticolinérgico,
  // como atropina o glicopirrolato,
  // antes o concomitantemente.
  //
  // En presencia de bradicardia,
  // el anticolinérgico debe administrarse
  // antes de Neostigmina.
  //
  // Concentración disponible utilizada:
  // 0,5 mg/ml.
  // ==================================================

  const dosisNeostigminaCalculada =
    pesoKg * 0.05;

  const dosisNeostigmina =
    Math.min(
      dosisNeostigminaCalculada,
      5
    );

  medicamentos.push({
    nombre: 'Neostigmina',
    dosisPorKg: 0.05,
    unidad: 'mg',
    preparacion:
      'IV · administrar con anticolinérgico',
    concentracion: 0.5,
    dosisTotal: dosisNeostigmina,
    volumenMl: calcularVolumen(
      dosisNeostigmina,
      0.5
    ),
    observacion:
      'Reversión del bloqueo neuromuscular no despolarizante. Regla institucional: 0,05 mg/kg IV, dentro del rango oficial de 0,03–0,07 mg/kg. La dosis debe individualizarse según el bloqueador y la respuesta al TOF. Administrar atropina o glicopirrolato antes o concomitantemente. Máximo absoluto: 5 mg.',
  });

  // ==================================================
  // ROCURONIO
  // ==================================================
  //
  // Dosis institucional utilizada:
  // 0,6 mg/kg IV.
  //
  // La ficha oficial pediátrica describe
  // 0,6 mg/kg como dosis inicial para
  // intubación traqueal.
  //
  // Puede utilizarse una dosis menor de
  // 0,45 mg/kg dependiendo de la edad
  // y de la técnica anestésica.
  //
  // Se elimina el antiguo límite de
  // 2,5 mg sobre 50 kg porque no tiene
  // respaldo en la referencia oficial.
  //
  // Concentración de referencia:
  // 10 mg/ml.
  // ==================================================

  const dosisRocuronio =
    pesoKg * 0.6;

  medicamentos.push({
    nombre: 'Rocuronio',
    dosisPorKg: 0.6,
    unidad: 'mg',
    preparacion:
      'Sin preparación indicada',
    concentracion: 10,
    dosisTotal: dosisRocuronio,
    volumenMl: calcularVolumen(
      dosisRocuronio,
      10
    ),
    observacion:
      'Dosis institucional: 0,6 mg/kg IV. La ficha oficial pediátrica utiliza 0,6 mg/kg como dosis inicial para intubación; puede requerir individualización según edad y técnica anestésica.',
  });

  // ==================================================
  // VECURONIO
  // ==================================================

  const dosisVecuronio =
    pesoKg * 0.1;

  medicamentos.push({
    nombre: 'Vecuronio',
    dosisPorKg: 0.1,
    unidad: 'mg',
    preparacion: '2 ml + 8 ml S.F.',
    concentracion: 0.1,
    dosisTotal: dosisVecuronio,
    volumenMl: calcularVolumen(
      dosisVecuronio,
      0.1
    ),
    observacion:
      'Regla reconstruida a partir de los parámetros y resultados de la nueva Hoja de PARO.',
  });

    // ==================================================
  // VERAPAMILO
  // ==================================================
  //
  // Uso de referencia:
  // TSV refractaria a tratamiento inicial,
  // bajo evaluación / consulta experta.
  //
  // AHA / AAP 2025:
  // Adenosina continúa siendo el tratamiento
  // farmacológico inicial de elección en TSV.
  //
  // Verapamilo puede considerarse como agente
  // alternativo en casos seleccionados y
  // refractarios, con supervisión experta.
  //
  // Ficha oficial:
  // 1 a 15 años:
  // 0,1–0,3 mg/kg IV.
  //
  // Para esta regla se conserva la dosis
  // institucional de 0,1 mg/kg.
  //
  // Máximo de la dosis inicial:
  // 5 mg.
  //
  // Administrar durante al menos 2 minutos
  // bajo monitorización continua de ECG
  // y presión arterial.
  //
  // ADVERTENCIA:
  // En neonatos y lactantes se han descrito
  // eventos hemodinámicos graves, algunos fatales.
  //
  // La aplicación no conoce siempre la edad
  // cuando el peso fue ingresado manualmente,
  // por lo que NO debe interpretarse como una
  // recomendación automática en <1 año.
  // ==================================================

  const dosisVerapamiloCalculada =
    pesoKg * 0.1;

  const dosisVerapamilo =
    Math.min(
      dosisVerapamiloCalculada,
      5
    );

  medicamentos.push({
    nombre: 'Verapamilo',
    dosisPorKg: 0.1,
    unidad: 'mg',
    preparacion:
      'Sin diluir · IV lento ≥ 2 min',
    concentracion: 2.5,
    dosisTotal: dosisVerapamilo,
    volumenMl: calcularVolumen(
      dosisVerapamilo,
      2.5
    ),
    observacion:
      'TSV refractaria: considerar solo con evaluación experta. Dosis inicial de referencia utilizada: 0,1 mg/kg IV, máximo 5 mg. Administrar durante al menos 2 minutos con monitorización continua de ECG y presión arterial. Precaución extrema en neonatos y lactantes por riesgo de deterioro hemodinámico grave.',
  });

  return medicamentos;
}