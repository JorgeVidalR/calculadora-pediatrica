import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  calcularInfusiones,
} from '../src/domain/infusions/infusionRules';

import type {
  ResultadoInfusion,
} from '../src/domain/infusions/infusionRules';

// ==================================================
// FUNCIÓN AUXILIAR
// ==================================================

function obtenerInfusion(
  pesoKg: number,
  nombre: string
): ResultadoInfusion {

  const infusiones =
    calcularInfusiones(
      pesoKg
    );

  const infusion =
    infusiones.find(
      (item) =>
        item.nombre === nombre
    );

  if (!infusion) {
    throw new Error(
      `No se encontró la infusión: ${nombre}`
    );
  }

  return infusion;
}

// ==================================================
// TESTS
// ==================================================

describe(
  'Infusiones continuas según Hoja de PARO',
  () => {

    // ==================================================
    // NORADRENALINA
    // ==================================================

    test(
      'Noradrenalina calcula correctamente para 5 kg',
      () => {

        const resultado =
          obtenerInfusion(
            5,
            'Noradrenalina'
          );

        expect(
          resultado.factorPeso
        ).toBe(
          0.3
        );

        expect(
          resultado.cantidadPreparacion
        ).toBeCloseTo(
          1.5
        );

        expect(
          resultado.dosisA1MlHr
        ).toBeCloseTo(
          0.1
        );

        expect(
          resultado.estado
        ).toBe(
          'calculable'
        );
      }
    );

    // ==================================================
    // DOBUTAMINA
    // ==================================================

    test(
      'Dobutamina calcula 30 mg para 5 kg',
      () => {

        const resultado =
          obtenerInfusion(
            5,
            'Dobutamina'
          );

        expect(
          resultado.estado
        ).toBe(
          'calculable'
        );

        expect(
          resultado.factorPeso
        ).toBe(
          6
        );

        expect(
          resultado.cantidadPreparacion
        ).toBe(
          30
        );

        expect(
          resultado.unidadPreparacion
        ).toBe(
          'mg'
        );

        // La Hoja de PARO no
        // especifica volumen para
        // Dobutamina.
        expect(
          resultado.volumenPreparacionMl
        ).toBeNull();

        expect(
          resultado.solucion
        ).toBe(
          'Fisiológico o Glucosado 5%'
        );

        expect(
          resultado.dosisA1MlHr
        ).toBe(
          2
        );

        expect(
          resultado.unidadDosis
        ).toBe(
          'mcg/kg/min'
        );

        expect(
          resultado.rangoDosis
        ).toBe(
          '2 - 20'
        );
      }
    );

    // ==================================================
    // REGLA x6
    // ==================================================

    test(
      'solo Dobutamina utiliza la regla x6 registrada en la Hoja de PARO',
      () => {

        const infusiones =
          calcularInfusiones(
            5
          );

        const dobutamina =
          infusiones.find(
            (infusion) =>
              infusion.nombre ===
              'Dobutamina'
          );

        const dopamina =
          infusiones.find(
            (infusion) =>
              infusion.nombre ===
              'Dopamina'
          );

        const ketamina =
          infusiones.find(
            (infusion) =>
              infusion.nombre ===
              'Ketamina (Sedación)'
          );

        const midazolam =
          infusiones.find(
            (infusion) =>
              infusion.nombre ===
              'Midazolam'
          );

        const vecuronio =
          infusiones.find(
            (infusion) =>
              infusion.nombre ===
              'Vecuronio'
          );

        // ----------------------------------------------
        // DOBUTAMINA
        // ----------------------------------------------

        expect(
          dobutamina?.estado
        ).toBe(
          'calculable'
        );

        expect(
          dobutamina?.factorPeso
        ).toBe(
          6
        );

        expect(
          dobutamina?.cantidadPreparacion
        ).toBe(
          30
        );

        // ----------------------------------------------
        // DOPAMINA
        // ----------------------------------------------

        expect(
          dopamina?.estado
        ).toBe(
          'informativa'
        );

        expect(
          dopamina?.factorPeso
        ).toBeNull();

        expect(
          dopamina?.cantidadPreparacion
        ).toBeNull();

        // ----------------------------------------------
        // KETAMINA SEDACIÓN
        // ----------------------------------------------

        expect(
          ketamina?.estado
        ).toBe(
          'informativa'
        );

        expect(
          ketamina?.factorPeso
        ).toBeNull();

        expect(
          ketamina?.cantidadPreparacion
        ).toBeNull();

        // ----------------------------------------------
        // MIDAZOLAM
        // ----------------------------------------------

        expect(
          midazolam?.estado
        ).toBe(
          'informativa'
        );

        expect(
          midazolam?.factorPeso
        ).toBeNull();

        expect(
          midazolam?.cantidadPreparacion
        ).toBeNull();

        // ----------------------------------------------
        // VECURONIO
        // ----------------------------------------------

        expect(
          vecuronio?.estado
        ).toBe(
          'informativa'
        );

        expect(
          vecuronio?.factorPeso
        ).toBeNull();

        expect(
          vecuronio?.cantidadPreparacion
        ).toBeNull();

        // Este dato sí está
        // especificado en la planilla.
        expect(
          vecuronio?.volumenPreparacionMl
        ).toBe(
          50
        );
      }
    );

    // ==================================================
    // KETAMINA ANESTESIA
    // ==================================================

    test(
      'Ketamina anestesia calcula 75 mg para 5 kg',
      () => {

        const resultado =
          obtenerInfusion(
            5,
            'Ketamina (Anestesia)'
          );

        expect(
          resultado.factorPeso
        ).toBe(
          15
        );

        expect(
          resultado.cantidadPreparacion
        ).toBe(
          75
        );

        expect(
          resultado.dosisA1MlHr
        ).toBe(
          5
        );

        expect(
          resultado.estado
        ).toBe(
          'calculable'
        );
      }
    );

    // ==================================================
    // DEXMEDETOMIDINA
    // ==================================================

    test(
      'Dexmedetomidina calcula 250 mcg para 5 kg',
      () => {

        const resultado =
          obtenerInfusion(
            5,
            'Dexmedetomidina'
          );

        expect(
          resultado.factorPeso
        ).toBe(
          50
        );

        expect(
          resultado.cantidadPreparacion
        ).toBe(
          250
        );

        expect(
          resultado.dosisA1MlHr
        ).toBe(
          1
        );
      }
    );

    // ==================================================
    // FENTANILO
    // ==================================================
    //
    // <= 25 kg:
    // x200
    //
    // > 25 kg:
    // sin diluir
    //
    // ==================================================

    test(
      'Fentanilo usa preparación x200 exactamente a 25 kg',
      () => {

        const resultado =
          obtenerInfusion(
            25,
            'Fentanilo'
          );

        expect(
          resultado.estado
        ).toBe(
          'calculable'
        );

        expect(
          resultado.factorPeso
        ).toBe(
          200
        );

        expect(
          resultado.cantidadPreparacion
        ).toBe(
          5000
        );

        expect(
          resultado.unidadPreparacion
        ).toBe(
          'mcg'
        );

        expect(
          resultado.volumenPreparacionMl
        ).toBe(
          50
        );

        expect(
          resultado.dosisA1MlHr
        ).toBe(
          2
        );

        expect(
          resultado.unidadDosis
        ).toBe(
          'mcg/kg/hr'
        );

        expect(
          resultado.rangoDosis
        ).toBe(
          '2 - 4'
        );
      }
    );

    test(
      'Fentanilo cambia a la regla sobre 25 kg',
      () => {

        const resultado =
          obtenerInfusion(
            25.1,
            'Fentanilo'
          );

        expect(
          resultado.estado
        ).toBe(
          'calculable'
        );

        expect(
          resultado.factorPeso
        ).toBeNull();

        expect(
          resultado.cantidadPreparacion
        ).toBeNull();

        expect(
          resultado.dosisA1MlHr
        ).toBe(
          50
        );

        expect(
          resultado.unidadDosis
        ).toBe(
          'mcg/hr'
        );

        expect(
          resultado.rangoDosis
        ).toBe(
          '50 - 100'
        );

        expect(
          resultado.observacion
        ).toContain(
          'sin diluir'
        );
      }
    );

    // ==================================================
    // MILRINONA
    // ==================================================
    //
    // <=30 kg:
    // 50 ml / 0.5
    //
    // >30 kg:
    // 100 ml / 0.25
    //
    // ==================================================

    test(
      'Milrinona utiliza 50 ml y 0.5 exactamente a 30 kg',
      () => {

        const resultado =
          obtenerInfusion(
            30,
            'Milrinona'
          );

        expect(
          resultado.cantidadPreparacion
        ).toBeCloseTo(
          45
        );

        expect(
          resultado.volumenPreparacionMl
        ).toBe(
          50
        );

        expect(
          resultado.dosisA1MlHr
        ).toBeCloseTo(
          0.5
        );
      }
    );

    test(
      'Milrinona cambia a 100 ml y 0.25 sobre 30 kg',
      () => {

        const resultado =
          obtenerInfusion(
            30.1,
            'Milrinona'
          );

        expect(
          resultado.cantidadPreparacion
        ).toBeCloseTo(
          45.2
        );

        expect(
          resultado.volumenPreparacionMl
        ).toBe(
          100
        );

        expect(
          resultado.dosisA1MlHr
        ).toBeCloseTo(
          0.25
        );
      }
    );

    // ==================================================
    // NITROPRUSIATO
    // ==================================================
    //
    // Volumen:
    //
    // <=30 kg = 50 ml
    // >30 kg  = 100 ml
    //
    // Dosis a 1 ml/hr:
    //
    // <30 kg  = 1
    // >=30 kg = 0.5
    //
    // ==================================================

    test(
      'Nitroprusiato usa regla inferior bajo 30 kg',
      () => {

        const resultado =
          obtenerInfusion(
            29,
            'Nitroprusiato'
          );

        expect(
          resultado.volumenPreparacionMl
        ).toBe(
          50
        );

        expect(
          resultado.dosisA1MlHr
        ).toBe(
          1
        );
      }
    );

    test(
      'Nitroprusiato reproduce la condición particular exactamente a 30 kg',
      () => {

        const resultado =
          obtenerInfusion(
            30,
            'Nitroprusiato'
          );

        expect(
          resultado.volumenPreparacionMl
        ).toBe(
          50
        );

        expect(
          resultado.dosisA1MlHr
        ).toBeCloseTo(
          0.5
        );
      }
    );

    test(
      'Nitroprusiato utiliza 100 ml sobre 30 kg',
      () => {

        const resultado =
          obtenerInfusion(
            30.1,
            'Nitroprusiato'
          );

        expect(
          resultado.volumenPreparacionMl
        ).toBe(
          100
        );

        expect(
          resultado.dosisA1MlHr
        ).toBeCloseTo(
          0.5
        );
      }
    );

    // ==================================================
    // PROPOFOL
    // ==================================================

    test(
      'Propofol 1 y 2 por ciento calculan correctamente para 10 kg',
      () => {

        const propofol1 =
          obtenerInfusion(
            10,
            'Propofol 1%'
          );

        const propofol2 =
          obtenerInfusion(
            10,
            'Propofol 2%'
          );

        // 10 / 10 = 1
        expect(
          propofol1.dosisA1MlHr
        ).toBe(
          1
        );

        // 20 / 10 = 2
        expect(
          propofol2.dosisA1MlHr
        ).toBe(
          2
        );

        // La indicación está
        // registrada en Propofol 1%.
        expect(
          propofol1.solucion
        ).toBe(
          'Sin diluir'
        );

        // No se extrapola a
        // Propofol 2%.
        expect(
          propofol2.solucion
        ).toBeNull();
      }
    );

    // ==================================================
    // PROSTAGLANDINA E1
    // ==================================================

    test(
      'Prostaglandina E1 permanece bloqueada',
      () => {

        const resultado =
          obtenerInfusion(
            10,
            'Prostaglandina E1'
          );

        expect(
          resultado.estado
        ).toBe(
          'bloqueada'
        );

        // No se utiliza ningún factor
        // hasta resolver x30 / x60.
        expect(
          resultado.factorPeso
        ).toBeNull();

        expect(
          resultado.cantidadPreparacion
        ).toBeNull();

        // Datos que sí coinciden
        // entre las referencias.
        expect(
          resultado.volumenPreparacionMl
        ).toBe(
          50
        );

        expect(
          resultado.solucion
        ).toBe(
          'Fisiológico'
        );

        expect(
          resultado.dosisA1MlHr
        ).toBe(
          0.01
        );

        expect(
          resultado.unidadDosis
        ).toBe(
          'mcg/kg/min'
        );

        expect(
          resultado.rangoDosis
        ).toBe(
          '0,01 - 0,05'
        );

        expect(
          resultado.observacion
        ).toContain(
          'x30'
        );

        expect(
          resultado.observacion
        ).toContain(
          'x60'
        );
      }
    );

    // ==================================================
    // ADRENALINA DE INFUSIÓN
    // ==================================================

    test(
      'Adrenalina de infusión permanece informativa',
      () => {

        const resultado =
          obtenerInfusion(
            5,
            'Adrenalina'
          );

        expect(
          resultado.estado
        ).toBe(
          'informativa'
        );

        expect(
          resultado.factorPeso
        ).toBeNull();

        expect(
          resultado.cantidadPreparacion
        ).toBeNull();

        expect(
          resultado.solucion
        ).toBe(
          'Fisiológico'
        );

        expect(
          resultado.rangoDosis
        ).toBe(
          '0,05 - 2'
        );
      }
    );

    // ==================================================
    // ISUPREL
    // ==================================================

    test(
      'Isuprel permanece informativa',
      () => {

        const resultado =
          obtenerInfusion(
            5,
            'Isuprel'
          );

        expect(
          resultado.estado
        ).toBe(
          'informativa'
        );

        expect(
          resultado.factorPeso
        ).toBeNull();

        expect(
          resultado.cantidadPreparacion
        ).toBeNull();

        expect(
          resultado.rangoDosis
        ).toBe(
          '0,05 - 0,5'
        );
      }
    );

    // ==================================================
    // DOPAMINA
    // ==================================================

    test(
      'Dopamina permanece informativa',
      () => {

        const resultado =
          obtenerInfusion(
            5,
            'Dopamina'
          );

        expect(
          resultado.estado
        ).toBe(
          'informativa'
        );

        expect(
          resultado.factorPeso
        ).toBeNull();

        expect(
          resultado.cantidadPreparacion
        ).toBeNull();

        expect(
          resultado.rangoDosis
        ).toBe(
          '2 - 20'
        );
      }
    );

    // ==================================================
    // KETAMINA SEDACIÓN
    // ==================================================

    test(
      'Ketamina sedación permanece informativa',
      () => {

        const resultado =
          obtenerInfusion(
            5,
            'Ketamina (Sedación)'
          );

        expect(
          resultado.estado
        ).toBe(
          'informativa'
        );

        expect(
          resultado.factorPeso
        ).toBeNull();

        expect(
          resultado.cantidadPreparacion
        ).toBeNull();

        expect(
          resultado.rangoDosis
        ).toBe(
          '2 - 6'
        );
      }
    );

    // ==================================================
    // MIDAZOLAM
    // ==================================================

    test(
      'Midazolam permanece informativo',
      () => {

        const resultado =
          obtenerInfusion(
            5,
            'Midazolam'
          );

        expect(
          resultado.estado
        ).toBe(
          'informativa'
        );

        expect(
          resultado.factorPeso
        ).toBeNull();

        expect(
          resultado.cantidadPreparacion
        ).toBeNull();

        expect(
          resultado.rangoDosis
        ).toBe(
          '2 - 4'
        );
      }
    );

    // ==================================================
    // VECURONIO
    // ==================================================

    test(
      'Vecuronio conserva 50 ml pero no inventa factor de preparación',
      () => {

        const resultado =
          obtenerInfusion(
            5,
            'Vecuronio'
          );

        expect(
          resultado.estado
        ).toBe(
          'informativa'
        );

        expect(
          resultado.factorPeso
        ).toBeNull();

        expect(
          resultado.cantidadPreparacion
        ).toBeNull();

        expect(
          resultado.volumenPreparacionMl
        ).toBe(
          50
        );

        expect(
          resultado.rangoDosis
        ).toBe(
          '1 - 3'
        );
      }
    );

    // ==================================================
    // ROCURONIO
    // ==================================================

    test(
      'Rocuronio permanece informativo',
      () => {

        const resultado =
          obtenerInfusion(
            5,
            'Rocuronio'
          );

        expect(
          resultado.estado
        ).toBe(
          'informativa'
        );

        expect(
          resultado.factorPeso
        ).toBeNull();

        expect(
          resultado.cantidadPreparacion
        ).toBeNull();

        expect(
          resultado.rangoDosis
        ).toBe(
          '5 - 15'
        );
      }
    );
  }
);