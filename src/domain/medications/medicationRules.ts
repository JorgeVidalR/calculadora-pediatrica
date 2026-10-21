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

  // ATROPINA
  const dosisAtropina =
    pesoKg < 5
      ? 5 * 0.02
      : pesoKg * 0.02;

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
      'El Excel aplica una dosis mínima equivalente a 5 kg.',
  });

  // ADENOSINA
  const dosisAdenosina = pesoKg * 0.1;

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

  // AMIODARONA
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

  // ATRACURIUM
  const dosisAtracurium = pesoKg * 0.6;

  medicamentos.push({
    nombre: 'Atracurium',
    dosisPorKg: 0.6,
    unidad: 'mg',
    preparacion: 'Sin diluir',
    concentracion: 10,
    dosisTotal: dosisAtracurium,
    volumenMl: calcularVolumen(
      dosisAtracurium,
      10
    ),
  });

  // BICARBONATO 8,4%
  const dosisBicarbonato = pesoKg;

  medicamentos.push({
    nombre: 'Bicarbonato 8,4%',
    dosisPorKg: 1,
    unidad: 'mEq',
    preparacion: 'Diluido al medio',
    concentracion: 0.5,
    dosisTotal: dosisBicarbonato,
    volumenMl: calcularVolumen(
      dosisBicarbonato,
      0.5
    ),
  });

  // CLORURO DE CALCIO 10%
  const dosisCloruroCalcio =
    pesoKg > 50
      ? 1000
      : pesoKg * 20;

  const volumenCloruroCalcio =
    pesoKg > 50
      ? 20
      : calcularVolumen(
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
      'Para pesos mayores a 50 kg el Excel fija 1000 mg y 20 ml.',
  });

  // DIAZEPAM
  const dosisDiazepam =
    pesoKg > 33
      ? 10
      : pesoKg * 0.3;

  medicamentos.push({
    nombre: 'Diazepam',
    dosisPorKg: 0.3,
    unidad: 'mg',
    preparacion: '2 ml + 8 ml S.F.',
    concentracion: 1,
    dosisTotal: dosisDiazepam,
    volumenMl: calcularVolumen(
      dosisDiazepam,
      1
    ),
    observacion:
      'Dosis máxima según Excel: 10 mg.',
  });

  // FENITOÍNA
  const dosisFenitoina = pesoKg * 20;

  medicamentos.push({
    nombre: 'Fenitoína',
    dosisPorKg: 20,
    unidad: 'mg',
    preparacion: '50 ml de S.F.',
    concentracion: 5,
    dosisTotal: dosisFenitoina,
    volumenMl: calcularVolumen(
      dosisFenitoina,
      5
    ),
  });

  // FENOBARBITAL
  const dosisFenobarbital = pesoKg * 20;

  medicamentos.push({
    nombre: 'Fenobarbital',
    dosisPorKg: 20,
    unidad: 'mg',
    preparacion: '20 ml de S.F.',
    concentracion: 10,
    dosisTotal: dosisFenobarbital,
    volumenMl: calcularVolumen(
      dosisFenobarbital,
      10
    ),
  });

  // FENTANILO
  const dosisFentanilo = pesoKg * 2;

  medicamentos.push({
    nombre: 'Fentanilo',
    dosisPorKg: 2,
    unidad: 'g',
    preparacion: 'Diluido al medio',
    concentracion: 25,
    dosisTotal: dosisFentanilo,
    volumenMl: calcularVolumen(
      dosisFentanilo,
      25
    ),
    requiereConfirmacionUnidad: true,
    observacion:
      'La Hoja de PARO registra la unidad como "g". Se conserva tal como aparece en la fuente hasta confirmación clínica.',
  });

  // FLUMAZENIL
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

  // GLUCONATO DE CALCIO 10%
  const dosisGluconato =
    pesoKg > 50
      ? 2500
      : pesoKg * 50;

  const volumenGluconato =
    Math.min(
      calcularVolumen(
        dosisGluconato,
        50
      ),
      20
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
      'El volumen se limita a un máximo de 20 ml según Excel.',
  });

  // GLUCOSA 30%
  const dosisGlucosa = pesoKg;

  medicamentos.push({
    nombre: 'Glucosa 30%',
    dosisPorKg: 1,
    unidad: 'ml',
    preparacion: 'Sin preparación indicada',
    concentracion: 1,
    dosisTotal: dosisGlucosa,
    volumenMl: dosisGlucosa,
  });

  // KETAMINA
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

  // LIDOCAÍNA
  const dosisLidocaina =
    pesoKg > 100
      ? 100
      : pesoKg;

  medicamentos.push({
    nombre: 'Lidocaína',
    dosisPorKg: 1,
    unidad: 'mg',
    preparacion: '1 ml + 9 ml S.F.',
    concentracion: 2,
    dosisTotal: dosisLidocaina,
    volumenMl: calcularVolumen(
      dosisLidocaina,
      2
    ),
    observacion:
      'Para pesos superiores a 100 kg el Excel fija una dosis total de 100 mg.',
  });

  // LORAZEPAM
  const dosisLorazepam =
    pesoKg * 0.1;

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
      'Regla reconstruida a partir de los parámetros y resultados de la nueva Hoja de PARO.',
  });

  // MIDAZOLAM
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

  // MORFINA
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

  // NALOXONA
  const dosisNaloxona =
    pesoKg > 40
      ? 400
      : pesoKg * 10;

  medicamentos.push({
    nombre: 'Naloxona',
    dosisPorKg: 10,
    unidad: 'g',
    preparacion: '1 ml + 9 ml S.F.',
    concentracion: 40,
    dosisTotal: dosisNaloxona,
    volumenMl: calcularVolumen(
      dosisNaloxona,
      40
    ),
    requiereConfirmacionUnidad: true,
    observacion:
      'La Hoja de PARO registra la unidad como "g". Para pesos superiores a 40 kg fija una dosis total de 400.',
  });

  // NEOSTIGMINA
  const dosisNeostigmina =
    pesoKg > 50
      ? 2.5
      : pesoKg * 0.05;

  medicamentos.push({
    nombre: 'Neostigmina',
    dosisPorKg: 0.05,
    unidad: 'mg',
    preparacion: 'Sin diluir',
    concentracion: 0.5,
    dosisTotal: dosisNeostigmina,
    volumenMl: calcularVolumen(
      dosisNeostigmina,
      0.5
    ),
    observacion:
      'Dosis máxima según Excel: 2,5 mg.',
  });

  // ROCURONIO
  const dosisRocuronio =
    pesoKg > 50
      ? 2.5
      : pesoKg * 0.6;

  medicamentos.push({
    nombre: 'Rocuronio',
    dosisPorKg: 0.6,
    unidad: 'mg',
    preparacion: 'Sin preparación indicada',
    concentracion: 10,
    dosisTotal: dosisRocuronio,
    volumenMl: calcularVolumen(
      dosisRocuronio,
      10
    ),
    observacion:
      'El Excel fija una dosis total de 2,5 mg cuando el peso supera 50 kg.',
  });

  // VECURONIO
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

  // VERAPAMILO
  const dosisVerapamilo =
    pesoKg > 100
      ? 10
      : pesoKg * 0.1;

  medicamentos.push({
    nombre: 'Verapamilo',
    dosisPorKg: 0.1,
    unidad: 'mg',
    preparacion: 'Sin preparación indicada',
    concentracion: 2.5,
    dosisTotal: dosisVerapamilo,
    volumenMl: calcularVolumen(
      dosisVerapamilo,
      2.5
    ),
    observacion:
      'Para pesos superiores a 100 kg el Excel fija una dosis total de 10 mg.',
  });

  return medicamentos;
}