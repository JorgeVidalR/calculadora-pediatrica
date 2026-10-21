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

function redondear(
  valor: number,
  decimales: number
): number {
  return Number(
    valor.toFixed(decimales)
  );
}

export function calcularInfusiones(
  pesoKg: number
): ResultadoInfusion[] {

  const infusiones:
    ResultadoInfusion[] = [];

  // --------------------------------------------------
  // ADRENALINA
  // --------------------------------------------------
  // El Excel nuevo sólo especifica solución y rango.
  // No se inventa factor ni preparación.

  infusiones.push({
    nombre: 'Adrenalina',
    factorPeso: null,
    cantidadPreparacion: null,
    unidadPreparacion: null,
    volumenPreparacionMl: null,
    solucion: 'Fisiológico',
    dosisA1MlHr: null,
    unidadDosis: null,
    rangoDosis: '0,05 - 2',
    estado: 'informativa',
    observacion:
      'La planilla no contiene una fórmula de preparación para esta infusión.',
  });

  // --------------------------------------------------
  // NORADRENALINA
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Noradrenalina',
    factorPeso: 0.3,
    cantidadPreparacion:
      redondear(
        pesoKg * 0.3,
        1
      ),
    unidadPreparacion: 'mg',
    volumenPreparacionMl: null,
    solucion: 'Glucosado 5%',
    dosisA1MlHr: 0.1,
    unidadDosis: 'mcg/kg/min',
    rangoDosis: '0,05 - 2',
    estado: 'calculable',
  });

  // --------------------------------------------------
  // ISUPREL
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Isuprel',
    factorPeso: null,
    cantidadPreparacion: null,
    unidadPreparacion: null,
    volumenPreparacionMl: null,
    solucion: null,
    dosisA1MlHr: null,
    unidadDosis: null,
    rangoDosis: '0,05 - 0,5',
    estado: 'informativa',
    observacion:
      'La planilla vigente sólo especifica el rango de dosis.',
  });

  // --------------------------------------------------
  // GRUPO x6
  //
  // Dobutamina
  // Dopamina
  // Ketamina sedación
  // Midazolam
  // Vecuronio
  //
  // La reunión confirmó que los cinco utilizan
  // la misma regla de cálculo.
  // --------------------------------------------------

  const cantidadGrupo6 =
    redondear(
      pesoKg * 6,
      0
    );

  const crearGrupo6 = (
    nombre: string,
    rangoDosis: string
  ): ResultadoInfusion => ({
    nombre,
    factorPeso: 6,
    cantidadPreparacion:
      cantidadGrupo6,
    unidadPreparacion: 'mg',
    volumenPreparacionMl: 50,
    solucion:
      'Fisiológico o Glucosado 5%',
    dosisA1MlHr: 2,
    unidadDosis: 'mcg/kg/min',
    rangoDosis,
    estado: 'calculable',
    observacion:
      'Regla compartida entre cinco fármacos según validación clínica.',
  });

  infusiones.push(
    crearGrupo6(
      'Dobutamina',
      '2 - 20'
    ),

    crearGrupo6(
      'Dopamina',
      '2 - 20'
    ),

    crearGrupo6(
      'Ketamina (Sedación)',
      '2 - 6'
    ),

    crearGrupo6(
      'Midazolam',
      '2 - 4'
    ),

    crearGrupo6(
      'Vecuronio',
      '1 - 3'
    )
  );

  // --------------------------------------------------
  // AMIODARONA
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Amiodarona',
    factorPeso: null,
    cantidadPreparacion: null,
    unidadPreparacion: null,
    volumenPreparacionMl: null,
    solucion: 'Glucosado 5%',
    dosisA1MlHr: null,
    unidadDosis: null,
    rangoDosis: '(25) - (5-15)',
    estado: 'informativa',
    observacion:
      'La planilla no contiene una fórmula de preparación en esta fila.',
  });

  // --------------------------------------------------
  // KETAMINA - ANESTESIA
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Ketamina (Anestesia)',
    factorPeso: 15,
    cantidadPreparacion:
      redondear(
        pesoKg * 15,
        0
      ),
    unidadPreparacion: 'mg',
    volumenPreparacionMl: null,
    solucion:
      'Fisiológico o Glucosado 5%',
    dosisA1MlHr: 5,
    unidadDosis: 'mcg/kg/min',
    rangoDosis: '10 - 40',
    estado: 'calculable',
  });

  // --------------------------------------------------
  // ROCURONIO
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Rocuronio',
    factorPeso: null,
    cantidadPreparacion: null,
    unidadPreparacion: null,
    volumenPreparacionMl: null,
    solucion: null,
    dosisA1MlHr: null,
    unidadDosis: null,
    rangoDosis: '5 - 15',
    estado: 'informativa',
    observacion:
      'La planilla vigente sólo especifica el rango de dosis.',
  });

  // --------------------------------------------------
  // DEXMEDETOMIDINA
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Dexmedetomidina',
    factorPeso: 50,
    cantidadPreparacion:
      redondear(
        pesoKg * 50,
        0
      ),
    unidadPreparacion: 'mcg',
    volumenPreparacionMl: null,
    solucion: null,
    dosisA1MlHr: 1,
    unidadDosis: 'mcg/kg/hr',
    rangoDosis: '0,2 - 1',
    estado: 'calculable',
  });

  // --------------------------------------------------
  // MORFINA
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Morfina',
    factorPeso: 1,
    cantidadPreparacion:
      redondear(
        pesoKg,
        1
      ),
    unidadPreparacion: 'mg',
    volumenPreparacionMl: null,
    solucion: null,
    dosisA1MlHr: 20,
    unidadDosis: 'mcg/kg/hr',
    rangoDosis: '10 - 60',
    estado: 'calculable',
  });

  // --------------------------------------------------
  // INSULINA
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Insulina',
    factorPeso: 5,
    cantidadPreparacion:
      redondear(
        pesoKg * 5,
        0
      ),
    unidadPreparacion: 'UI',
    volumenPreparacionMl: null,
    solucion: null,
    dosisA1MlHr: 0.1,
    unidadDosis: 'UI/kg/hr',
    rangoDosis: '0,05 ->',
    estado: 'calculable',
  });

  // --------------------------------------------------
  // LIDOCAINA
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Lidocaina',
    factorPeso: 30,
    cantidadPreparacion:
      redondear(
        pesoKg * 30,
        0
      ),
    unidadPreparacion: 'mg',
    volumenPreparacionMl: null,
    solucion: null,
    dosisA1MlHr: 10,
    unidadDosis: 'mcg/kg/min',
    rangoDosis: '15 - 50',
    estado: 'calculable',
  });

  // --------------------------------------------------
  // LABETALOL
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Labetalol',
    factorPeso: 25,
    cantidadPreparacion:
      redondear(
        pesoKg * 25,
        0
      ),
    unidadPreparacion: 'mg',
    volumenPreparacionMl: 100,
    solucion: null,
    dosisA1MlHr: 0.25,
    unidadDosis: 'mg/kg/hr',
    rangoDosis: '0,25 - 3',
    estado: 'calculable',
  });

  // --------------------------------------------------
  // TIOPENTAL
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Tiopental',
    factorPeso: 100,
    cantidadPreparacion:
      redondear(
        pesoKg * 100,
        0
      ),
    unidadPreparacion: 'mg',
    volumenPreparacionMl: null,
    solucion: null,
    dosisA1MlHr: 1,
    unidadDosis: 'mg/kg/hr',
    rangoDosis: '2 - 8',
    estado: 'calculable',
  });

  // --------------------------------------------------
  // MILRINONA
  // Excel:
  // >30 kg -> en 100 ml / 0,25
  // <=30 kg -> en 50 ml / 0,5
  // --------------------------------------------------

  const milrinonaPesoAlto =
    pesoKg > 30;

  infusiones.push({
    nombre: 'Milrinona',
    factorPeso: 1.5,
    cantidadPreparacion:
      redondear(
        pesoKg * 1.5,
        1
      ),
    unidadPreparacion: 'mg',

    volumenPreparacionMl:
      milrinonaPesoAlto
        ? 100
        : 50,

    solucion: null,

    dosisA1MlHr:
      milrinonaPesoAlto
        ? 0.25
        : 0.5,

    unidadDosis: 'mcg/kg/min',
    rangoDosis: '0,5 - 0,75',
    estado: 'calculable',
  });

  // --------------------------------------------------
  // LORAZEPAM
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Lorazepam',
    factorPeso: 2.5,
    cantidadPreparacion:
      redondear(
        pesoKg * 2.5,
        1
      ),
    unidadPreparacion: 'mg',
    volumenPreparacionMl: 50,
    solucion: 'Glucosado 5%',
    dosisA1MlHr: 0.05,
    unidadDosis: 'mg/kg/hr',
    rangoDosis: '0,01 - 0,1',
    estado: 'calculable',
  });

  // --------------------------------------------------
  // NITROPRUSIATO
  //
  // IMPORTANTE:
  // reproducimos literalmente las condiciones
  // del Excel.
  //
  // Volumen:
  // >30 = 100 ml
  // <=30 = 50 ml
  //
  // dosis 1 ml/hr:
  // <30 = 1
  // >=30 = 0,5
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Nitroprusiato',
    factorPeso: 3,

    cantidadPreparacion:
      redondear(
        pesoKg * 3,
        0
      ),

    unidadPreparacion: 'mg',

    volumenPreparacionMl:
      pesoKg > 30
        ? 100
        : 50,

    solucion: null,

    dosisA1MlHr:
      pesoKg < 30
        ? 1
        : 0.5,

    unidadDosis: 'mcg/kg/min',
    rangoDosis: '0,5 - 4',
    estado: 'calculable',
  });

  // --------------------------------------------------
  // FUROSEMIDA
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Furosemida',
    factorPeso: 5,
    cantidadPreparacion:
      redondear(
        pesoKg * 5,
        0
      ),
    unidadPreparacion: 'mg',
    volumenPreparacionMl: 50,
    solucion: 'Fisiológico',
    dosisA1MlHr: 0.1,
    unidadDosis: 'mg/kg/hr',
    rangoDosis: '0,05 - 1',
    estado: 'calculable',
  });

  // --------------------------------------------------
  // FENTANILO
  //
  // <=25 kg:
  // x200
  // peso*200 mcg
  // en 50 ml
  // SF o G5%
  // 2 mcg/kg/hr
  // rango 2-4
  //
  // >25 kg:
  // Sin diluir
  // 50 mcg/hr
  // rango 50-100
  // --------------------------------------------------

  if (pesoKg > 25) {
    infusiones.push({
      nombre: 'Fentanilo',
      factorPeso: null,
      cantidadPreparacion: null,
      unidadPreparacion: null,
      volumenPreparacionMl: null,
      solucion: null,
      dosisA1MlHr: 50,
      unidadDosis: 'mcg/hr',
      rangoDosis: '50 - 100',
      estado: 'calculable',
      observacion:
        'Para pesos superiores a 25 kg el Excel indica usar sin diluir.',
    });
  } else {
    infusiones.push({
      nombre: 'Fentanilo',
      factorPeso: 200,
      cantidadPreparacion:
        redondear(
          pesoKg * 200,
          0
        ),
      unidadPreparacion: 'mcg',
      volumenPreparacionMl: 50,
      solucion: 'SF o G5%',
      dosisA1MlHr: 2,
      unidadDosis: 'mcg/kg/hr',
      rangoDosis: '2 - 4',
      estado: 'calculable',
    });
  }

  // --------------------------------------------------
  // PROPOFOL 1%
  // Dosis a 1 ml/hr = 10 / peso
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Propofol 1%',
    factorPeso: null,
    cantidadPreparacion: null,
    unidadPreparacion: null,
    volumenPreparacionMl: null,
    solucion: 'Sin diluir',

    dosisA1MlHr:
      10 / pesoKg,

    unidadDosis: 'mg/kg/hr',
    rangoDosis: '7,5 - 15',
    estado: 'calculable',
  });

  // --------------------------------------------------
  // PROPOFOL 2%
  // Dosis a 1 ml/hr = 20 / peso
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Propofol 2%',
    factorPeso: null,
    cantidadPreparacion: null,
    unidadPreparacion: null,
    volumenPreparacionMl: null,
    solucion: 'Sin diluir',

    dosisA1MlHr:
      20 / pesoKg,

    unidadDosis: 'mg/kg/hr',
    rangoDosis: '7,5 - 15',
    estado: 'calculable',
  });

  // --------------------------------------------------
  // FENOTEROL
  // Dosis a 1 ml/hr = 0,83 / peso
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Fenoterol',
    factorPeso: null,
    cantidadPreparacion: null,
    unidadPreparacion: null,
    volumenPreparacionMl: null,
    solucion: 'Sin diluir',

    dosisA1MlHr:
      0.83 / pesoKg,

    unidadDosis: 'mcg/kg/min',
    rangoDosis: '0,1 - 0,3',
    estado: 'calculable',
  });

  // --------------------------------------------------
  // PROSTAGLANDINA E1
  //
  // NO SE CALCULA:
  //
  // Hoja de Paro -> x30
  // Impresión    -> x60
  //
  // Hasta resolver la inconsistencia.
  // --------------------------------------------------

  infusiones.push({
    nombre: 'Prostaglandina E1',
    factorPeso: null,
    cantidadPreparacion: null,
    unidadPreparacion: null,
    volumenPreparacionMl: null,
    solucion: 'Fisiológico',
    dosisA1MlHr: 0.01,
    unidadDosis: 'mcg/kg/min',
    rangoDosis: '0,01 - 0,05',
    estado: 'bloqueada',
    observacion:
      'No calcular automáticamente: la hoja principal utiliza x30 y la hoja de impresión utiliza x60.',
  });

  return infusiones;
}