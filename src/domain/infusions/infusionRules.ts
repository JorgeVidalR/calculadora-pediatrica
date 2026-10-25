export type EstadoInfusion =
  | 'calculable'
  | 'informativa'
  | 'bloqueada';

export interface ResultadoInfusion {
  nombre: string;

  factorPeso: number | null;

  cantidadPreparacion: number | null;
  unidadPreparacion: string | null;

  volumenPreparacionMl: number | null;
  solucion: string | null;

  dosisA1MlHr: number | null;
  unidadDosis: string | null;

  rangoDosis: string;

  estado: EstadoInfusion;

  observacion?: string;
}

// ==================================================
// REDONDEO
// ==================================================

function redondear(
  valor: number,
  decimales: number
): number {
  return Number(
    valor.toFixed(decimales)
  );
}

// ==================================================
// CALCULAR INFUSIONES
// ==================================================

export function calcularInfusiones(
  pesoKg: number
): ResultadoInfusion[] {

  const infusiones:
    ResultadoInfusion[] = [];

  // ==================================================
  // ADRENALINA
  // ==================================================

  infusiones.push({
    nombre: 'Adrenalina',

    factorPeso: null,

    cantidadPreparacion: null,
    unidadPreparacion: null,

    volumenPreparacionMl: null,

    solucion:
      'Fisiológico',

    dosisA1MlHr: null,
    unidadDosis: null,

    rangoDosis:
      '0,05 - 2',

    estado:
      'informativa',

    observacion:
      'La Hoja de PARO no contiene una fórmula de preparación para esta infusión.',
  });

  // ==================================================
  // NORADRENALINA
  // ==================================================

  infusiones.push({
    nombre:
      'Noradrenalina',

    factorPeso:
      0.3,

    cantidadPreparacion:
      redondear(
        pesoKg * 0.3,
        1
      ),

    unidadPreparacion:
      'mg',

    volumenPreparacionMl:
      null,

    solucion:
      'Glucosado 5%',

    dosisA1MlHr:
      0.1,

    unidadDosis:
      'mcg/kg/min',

    rangoDosis:
      '0,05 - 2',

    estado:
      'calculable',
  });

  // ==================================================
  // ISUPREL
  // ==================================================

  infusiones.push({
    nombre:
      'Isuprel',

    factorPeso:
      null,

    cantidadPreparacion:
      null,

    unidadPreparacion:
      null,

    volumenPreparacionMl:
      null,

    solucion:
      null,

    dosisA1MlHr:
      null,

    unidadDosis:
      null,

    rangoDosis:
      '0,05 - 0,5',

    estado:
      'informativa',

    observacion:
      'La Hoja de PARO vigente sólo especifica el rango de dosis.',
  });

  // ==================================================
  // DOBUTAMINA
  // ==================================================
  //
  // Hoja de PARO:
  //
  // x6
  // Peso x 6 mg
  // Fisiológico o Glucosado 5%
  // 2 mcg/kg/min a 1 ml/hr
  // rango 2 - 20
  //
  // ==================================================

  infusiones.push({
    nombre:
      'Dobutamina',

    factorPeso:
      6,

    cantidadPreparacion:
      redondear(
        pesoKg * 6,
        0
      ),

    unidadPreparacion:
      'mg',

    volumenPreparacionMl:
      null,

    solucion:
      'Fisiológico o Glucosado 5%',

    dosisA1MlHr:
      2,

    unidadDosis:
      'mcg/kg/min',

    rangoDosis:
      '2 - 20',

    estado:
      'calculable',
  });

  // ==================================================
  // DOPAMINA
  // ==================================================
  //
  // La Hoja de PARO solamente entrega el rango.
  // No se extrapola la fórmula de Dobutamina.
  //
  // ==================================================

  infusiones.push({
    nombre:
      'Dopamina',

    factorPeso:
      null,

    cantidadPreparacion:
      null,

    unidadPreparacion:
      null,

    volumenPreparacionMl:
      null,

    solucion:
      null,

    dosisA1MlHr:
      null,

    unidadDosis:
      null,

    rangoDosis:
      '2 - 20',

    estado:
      'informativa',

    observacion:
      'La Hoja de PARO vigente sólo especifica el rango de dosis. No se extrapola automáticamente la fórmula de Dobutamina.',
  });

  // ==================================================
  // KETAMINA - SEDACIÓN
  // ==================================================

  infusiones.push({
    nombre:
      'Ketamina (Sedación)',

    factorPeso:
      null,

    cantidadPreparacion:
      null,

    unidadPreparacion:
      null,

    volumenPreparacionMl:
      null,

    solucion:
      null,

    dosisA1MlHr:
      null,

    unidadDosis:
      null,

    rangoDosis:
      '2 - 6',

    estado:
      'informativa',

    observacion:
      'La Hoja de PARO vigente sólo especifica el rango de dosis para Ketamina en sedación.',
  });

  // ==================================================
  // MIDAZOLAM
  // ==================================================

  infusiones.push({
    nombre:
      'Midazolam',

    factorPeso:
      null,

    cantidadPreparacion:
      null,

    unidadPreparacion:
      null,

    volumenPreparacionMl:
      null,

    solucion:
      null,

    dosisA1MlHr:
      null,

    unidadDosis:
      null,

    rangoDosis:
      '2 - 4',

    estado:
      'informativa',

    observacion:
      'La Hoja de PARO vigente sólo especifica el rango de dosis para esta infusión.',
  });

  // ==================================================
  // VECURONIO
  // ==================================================
  //
  // La planilla registra:
  //
  // en 50 ml
  // rango 1 - 3
  //
  // No registra factor ni cantidad.
  //
  // ==================================================

  infusiones.push({
    nombre:
      'Vecuronio',

    factorPeso:
      null,

    cantidadPreparacion:
      null,

    unidadPreparacion:
      null,

    volumenPreparacionMl:
      50,

    solucion:
      null,

    dosisA1MlHr:
      null,

    unidadDosis:
      null,

    rangoDosis:
      '1 - 3',

    estado:
      'informativa',

    observacion:
      'La Hoja de PARO indica preparar en 50 ml, pero no especifica factor ni cantidad de fármaco.',
  });

  // ==================================================
  // AMIODARONA
  // ==================================================

  infusiones.push({
    nombre:
      'Amiodarona',

    factorPeso:
      null,

    cantidadPreparacion:
      null,

    unidadPreparacion:
      null,

    volumenPreparacionMl:
      null,

    solucion:
      'Glucosado 5%',

    dosisA1MlHr:
      null,

    unidadDosis:
      null,

    rangoDosis:
      '(25) - (5-15)',

    estado:
      'informativa',

    observacion:
      'La Hoja de PARO no contiene una fórmula de preparación en esta fila.',
  });

  // ==================================================
  // KETAMINA - ANESTESIA
  // ==================================================

  infusiones.push({
    nombre:
      'Ketamina (Anestesia)',

    factorPeso:
      15,

    cantidadPreparacion:
      redondear(
        pesoKg * 15,
        0
      ),

    unidadPreparacion:
      'mg',

    volumenPreparacionMl:
      null,

    solucion:
      'Fisiológico o Glucosado 5%',

    dosisA1MlHr:
      5,

    unidadDosis:
      'mcg/kg/min',

    rangoDosis:
      '10 - 40',

    estado:
      'calculable',
  });

  // ==================================================
  // ROCURONIO
  // ==================================================

  infusiones.push({
    nombre:
      'Rocuronio',

    factorPeso:
      null,

    cantidadPreparacion:
      null,

    unidadPreparacion:
      null,

    volumenPreparacionMl:
      null,

    solucion:
      null,

    dosisA1MlHr:
      null,

    unidadDosis:
      null,

    rangoDosis:
      '5 - 15',

    estado:
      'informativa',

    observacion:
      'La Hoja de PARO vigente sólo especifica el rango de dosis.',
  });

  // ==================================================
  // DEXMEDETOMIDINA
  // ==================================================

  infusiones.push({
    nombre:
      'Dexmedetomidina',

    factorPeso:
      50,

    cantidadPreparacion:
      redondear(
        pesoKg * 50,
        0
      ),

    unidadPreparacion:
      'mcg',

    volumenPreparacionMl:
      null,

    solucion:
      null,

    dosisA1MlHr:
      1,

    unidadDosis:
      'mcg/kg/hr',

    rangoDosis:
      '0,2 - 1',

    estado:
      'calculable',
  });

  // ==================================================
  // MORFINA
  // ==================================================

  infusiones.push({
    nombre:
      'Morfina',

    factorPeso:
      1,

    cantidadPreparacion:
      redondear(
        pesoKg,
        1
      ),

    unidadPreparacion:
      'mg',

    volumenPreparacionMl:
      null,

    solucion:
      null,

    dosisA1MlHr:
      20,

    unidadDosis:
      'mcg/kg/hr',

    rangoDosis:
      '10 - 60',

    estado:
      'calculable',
  });

  // ==================================================
  // INSULINA
  // ==================================================

  infusiones.push({
    nombre:
      'Insulina',

    factorPeso:
      5,

    cantidadPreparacion:
      redondear(
        pesoKg * 5,
        0
      ),

    unidadPreparacion:
      'UI',

    volumenPreparacionMl:
      null,

    solucion:
      null,

    dosisA1MlHr:
      0.1,

    unidadDosis:
      'UI/kg/hr',

    rangoDosis:
      '0,05 ->',

    estado:
      'calculable',
  });

  // ==================================================
  // LIDOCAINA
  // ==================================================

  infusiones.push({
    nombre:
      'Lidocaina',

    factorPeso:
      30,

    cantidadPreparacion:
      redondear(
        pesoKg * 30,
        0
      ),

    unidadPreparacion:
      'mg',

    volumenPreparacionMl:
      null,

    solucion:
      null,

    dosisA1MlHr:
      10,

    unidadDosis:
      'mcg/kg/min',

    rangoDosis:
      '15 - 50',

    estado:
      'calculable',
  });

  // ==================================================
  // LABETALOL
  // ==================================================

  infusiones.push({
    nombre:
      'Labetalol',

    factorPeso:
      25,

    cantidadPreparacion:
      redondear(
        pesoKg * 25,
        0
      ),

    unidadPreparacion:
      'mg',

    volumenPreparacionMl:
      100,

    solucion:
      null,

    dosisA1MlHr:
      0.25,

    unidadDosis:
      'mg/kg/hr',

    rangoDosis:
      '0,25 - 3',

    estado:
      'calculable',
  });

  // ==================================================
  // TIOPENTAL
  // ==================================================

  infusiones.push({
    nombre:
      'Tiopental',

    factorPeso:
      100,

    cantidadPreparacion:
      redondear(
        pesoKg * 100,
        0
      ),

    unidadPreparacion:
      'mg',

    volumenPreparacionMl:
      null,

    solucion:
      null,

    dosisA1MlHr:
      1,

    unidadDosis:
      'mg/kg/hr',

    rangoDosis:
      '2 - 8',

    estado:
      'calculable',
  });

  // ==================================================
  // MILRINONA
  // ==================================================
  //
  // Peso > 30 kg:
  // 100 ml
  // 0,25 mcg/kg/min
  //
  // Peso <= 30 kg:
  // 50 ml
  // 0,5 mcg/kg/min
  //
  // ==================================================

  const milrinonaPesoAlto =
    pesoKg > 30;

  infusiones.push({
    nombre:
      'Milrinona',

    factorPeso:
      1.5,

    cantidadPreparacion:
      redondear(
        pesoKg * 1.5,
        1
      ),

    unidadPreparacion:
      'mg',

    volumenPreparacionMl:
      milrinonaPesoAlto
        ? 100
        : 50,

    solucion:
      null,

    dosisA1MlHr:
      milrinonaPesoAlto
        ? 0.25
        : 0.5,

    unidadDosis:
      'mcg/kg/min',

    rangoDosis:
      '0,5 - 0,75',

    estado:
      'calculable',
  });

  // ==================================================
  // LORAZEPAM
  // ==================================================

  infusiones.push({
    nombre:
      'Lorazepam',

    factorPeso:
      2.5,

    cantidadPreparacion:
      redondear(
        pesoKg * 2.5,
        1
      ),

    unidadPreparacion:
      'mg',

    volumenPreparacionMl:
      50,

    solucion:
      'Glucosado 5%',

    dosisA1MlHr:
      0.05,

    unidadDosis:
      'mg/kg/hr',

    rangoDosis:
      '0,01 - 0,1',

    estado:
      'calculable',
  });

  // ==================================================
  // NITROPRUSIATO
  // ==================================================
  //
  // Reproducción literal de las condiciones
  // registradas en la Hoja de PARO.
  //
  // Volumen:
  //
  // >30 kg  -> 100 ml
  // <=30 kg -> 50 ml
  //
  // Dosis a 1 ml/hr:
  //
  // <30 kg  -> 1
  // >=30 kg -> 0,5
  //
  // ==================================================

  infusiones.push({
    nombre:
      'Nitroprusiato',

    factorPeso:
      3,

    cantidadPreparacion:
      redondear(
        pesoKg * 3,
        0
      ),

    unidadPreparacion:
      'mg',

    volumenPreparacionMl:
      pesoKg > 30
        ? 100
        : 50,

    solucion:
      null,

    dosisA1MlHr:
      pesoKg < 30
        ? 1
        : 0.5,

    unidadDosis:
      'mcg/kg/min',

    rangoDosis:
      '0,5 - 4',

    estado:
      'calculable',
  });

  // ==================================================
  // FUROSEMIDA
  // ==================================================

  infusiones.push({
    nombre:
      'Furosemida',

    factorPeso:
      5,

    cantidadPreparacion:
      redondear(
        pesoKg * 5,
        0
      ),

    unidadPreparacion:
      'mg',

    volumenPreparacionMl:
      50,

    solucion:
      'Fisiológico',

    dosisA1MlHr:
      0.1,

    unidadDosis:
      'mg/kg/hr',

    rangoDosis:
      '0,05 - 1',

    estado:
      'calculable',
  });

  // ==================================================
  // FENTANILO
  // ==================================================

  if (
    pesoKg > 25
  ) {

    infusiones.push({
      nombre:
        'Fentanilo',

      factorPeso:
        null,

      cantidadPreparacion:
        null,

      unidadPreparacion:
        null,

      volumenPreparacionMl:
        null,

      solucion:
        null,

      dosisA1MlHr:
        50,

      unidadDosis:
        'mcg/hr',

      rangoDosis:
        '50 - 100',

      estado:
        'calculable',

      observacion:
        'Para pesos superiores a 25 kg la Hoja de PARO indica usar sin diluir.',
    });

  } else {

    infusiones.push({
      nombre:
        'Fentanilo',

      factorPeso:
        200,

      cantidadPreparacion:
        redondear(
          pesoKg * 200,
          0
        ),

      unidadPreparacion:
        'mcg',

      volumenPreparacionMl:
        50,

      solucion:
        'SF o G5%',

      dosisA1MlHr:
        2,

      unidadDosis:
        'mcg/kg/hr',

      rangoDosis:
        '2 - 4',

      estado:
        'calculable',
    });
  }

  // ==================================================
  // PROPOFOL 1%
  // ==================================================

  infusiones.push({
    nombre:
      'Propofol 1%',

    factorPeso:
      null,

    cantidadPreparacion:
      null,

    unidadPreparacion:
      null,

    volumenPreparacionMl:
      null,

    solucion:
      'Sin diluir',

    dosisA1MlHr:
      redondear(
        10 / pesoKg,
        3
      ),

    unidadDosis:
      'mg/kg/hr',

    rangoDosis:
      '7,5 - 15',

    estado:
      'calculable',
  });

  // ==================================================
  // PROPOFOL 2%
  // ==================================================
  //
  // La Hoja de PARO no repite la indicación
  // "Sin diluir" que aparece en Propofol 1%.
  //
  // Por seguridad no se extrapola.
  //
  // ==================================================

  infusiones.push({
    nombre:
      'Propofol 2%',

    factorPeso:
      null,

    cantidadPreparacion:
      null,

    unidadPreparacion:
      null,

    volumenPreparacionMl:
      null,

    solucion:
      null,

    dosisA1MlHr:
      redondear(
        20 / pesoKg,
        3
      ),

    unidadDosis:
      'mg/kg/hr',

    rangoDosis:
      '7,5 - 15',

    estado:
      'calculable',
  });

  // ==================================================
  // FENOTEROL
  // ==================================================

    infusiones.push({
    nombre:
      'Fenoterol',

    factorPeso:
      null,

    cantidadPreparacion:
      null,

    unidadPreparacion:
      null,

    volumenPreparacionMl:
      null,

    solucion:
      null,

    dosisA1MlHr:
      redondear(
        0.83 / pesoKg,
        3
      ),

    unidadDosis:
      'mcg/kg/min',

    rangoDosis:
      '0,1 - 0,3',

    estado:
      'calculable',
  });
  // ==================================================
  // PROSTAGLANDINA E1
  // ==================================================
  //
  // INCONSISTENCIA DE LA FUENTE:
  //
  // Hoja de Paro:
  // factor x30
  // cálculo x30
  //
  // Hoja de Impresión:
  // factor visual x30
  // cálculo x60
  //
  // Por seguridad no se calcula automáticamente
  // la cantidad de Prostaglandina E1.
  //
  // Los datos que sí coinciden se conservan:
  //
  // - 50 ml
  // - Fisiológico
  // - 0,01 mcg/kg/min a 1 ml/hr
  // - rango 0,01 - 0,05
  //
  // ==================================================

  infusiones.push({
    nombre:
      'Prostaglandina E1',

    factorPeso:
      null,

    cantidadPreparacion:
      null,

    unidadPreparacion:
      null,

    volumenPreparacionMl:
      50,

    solucion:
      'Fisiológico',

    dosisA1MlHr:
      0.01,

    unidadDosis:
      'mcg/kg/min',

    rangoDosis:
      '0,01 - 0,05',

    estado:
      'bloqueada',

    observacion:
      'No calcular automáticamente la cantidad: la Hoja de Paro utiliza x30 y la hoja de Impresión contiene una fórmula x60.',
  });

  // ==================================================
  // RESULTADO
  // ==================================================

  return infusiones;
}