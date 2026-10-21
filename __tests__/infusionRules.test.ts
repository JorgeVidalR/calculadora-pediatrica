import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  calcularInfusiones,
  ResultadoInfusion,
} from '../src/domain/infusions/infusionRules';

function obtenerInfusion(
  pesoKg: number,
  nombre: string
): ResultadoInfusion {
  const infusiones =
    calcularInfusiones(pesoKg);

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

describe(
  'Infusiones continuas según Hoja de PARO',
  () => {

    // --------------------------------------------------
    // NORADRENALINA
    // --------------------------------------------------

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
        ).toBe(0.3);

        expect(
          resultado.cantidadPreparacion
        ).toBeCloseTo(1.5);

        expect(
          resultado.dosisA1MlHr
        ).toBeCloseTo(0.1);

        expect(
          resultado.estado
        ).toBe('calculable');
      }
    );

    // --------------------------------------------------
    // GRUPO QUE COMPARTE REGLA x6
    // --------------------------------------------------

    test(
      'Dobutamina calcula 30 mg para 5 kg',
      () => {
        const resultado =
          obtenerInfusion(
            5,
            'Dobutamina'
          );

        expect(
          resultado.factorPeso
        ).toBe(6);

        expect(
          resultado.cantidadPreparacion
        ).toBe(30);

        expect(
          resultado.volumenPreparacionMl
        ).toBe(50);

        expect(
          resultado.dosisA1MlHr
        ).toBe(2);
      }
    );

    test(
      'los cinco medicamentos comparten la regla x6',
      () => {
        const nombres = [
          'Dobutamina',
          'Dopamina',
          'Ketamina (Sedación)',
          'Midazolam',
          'Vecuronio',
        ];

        for (const nombre of nombres) {
          const resultado =
            obtenerInfusion(
              5,
              nombre
            );

          expect(
            resultado.factorPeso
          ).toBe(6);

          expect(
            resultado.cantidadPreparacion
          ).toBe(30);

          expect(
            resultado.volumenPreparacionMl
          ).toBe(50);

          expect(
            resultado.dosisA1MlHr
          ).toBe(2);
        }
      }
    );

    // --------------------------------------------------
    // KETAMINA ANESTESIA
    // --------------------------------------------------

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
        ).toBe(15);

        expect(
          resultado.cantidadPreparacion
        ).toBe(75);

        expect(
          resultado.dosisA1MlHr
        ).toBe(5);
      }
    );

    // --------------------------------------------------
    // DEXMEDETOMIDINA
    // --------------------------------------------------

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
        ).toBe(50);

        expect(
          resultado.cantidadPreparacion
        ).toBe(250);

        expect(
          resultado.dosisA1MlHr
        ).toBe(1);
      }
    );

    // --------------------------------------------------
    // FENTANILO
    // Caso frontera 25 / 26 kg
    // --------------------------------------------------

    test(
      'Fentanilo usa regla pediátrica hasta 25 kg',
      () => {
        const resultado =
          obtenerInfusion(
            25,
            'Fentanilo'
          );

        expect(
          resultado.factorPeso
        ).toBe(200);

        expect(
          resultado.cantidadPreparacion
        ).toBe(5000);

        expect(
          resultado.volumenPreparacionMl
        ).toBe(50);

        expect(
          resultado.dosisA1MlHr
        ).toBe(2);

        expect(
          resultado.unidadDosis
        ).toBe('mcg/kg/hr');
      }
    );

    test(
      'Fentanilo cambia de regla sobre 25 kg',
      () => {
        const resultado =
          obtenerInfusion(
            26,
            'Fentanilo'
          );

        expect(
          resultado.factorPeso
        ).toBeNull();

        expect(
          resultado.cantidadPreparacion
        ).toBeNull();

        expect(
          resultado.dosisA1MlHr
        ).toBe(50);

        expect(
          resultado.unidadDosis
        ).toBe('mcg/hr');

        expect(
          resultado.rangoDosis
        ).toBe('50 - 100');
      }
    );

    // --------------------------------------------------
    // MILRINONA
    // Caso frontera 30 / 31 kg
    // --------------------------------------------------

    test(
      'Milrinona usa preparación de 50 ml hasta 30 kg',
      () => {
        const resultado =
          obtenerInfusion(
            30,
            'Milrinona'
          );

        expect(
          resultado.cantidadPreparacion
        ).toBeCloseTo(45);

        expect(
          resultado.volumenPreparacionMl
        ).toBe(50);

        expect(
          resultado.dosisA1MlHr
        ).toBeCloseTo(0.5);
      }
    );

    test(
      'Milrinona cambia preparación sobre 30 kg',
      () => {
        const resultado =
          obtenerInfusion(
            31,
            'Milrinona'
          );

        expect(
          resultado.cantidadPreparacion
        ).toBeCloseTo(46.5);

        expect(
          resultado.volumenPreparacionMl
        ).toBe(100);

        expect(
          resultado.dosisA1MlHr
        ).toBeCloseTo(0.25);
      }
    );

    // --------------------------------------------------
    // NITROPRUSIATO
    //
    // Importante:
    // el Excel tiene comportamiento particular
    // exactamente en 30 kg.
    // --------------------------------------------------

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
        ).toBe(50);

        expect(
          resultado.dosisA1MlHr
        ).toBe(1);
      }
    );

    test(
      'Nitroprusiato reproduce la condición del Excel exactamente en 30 kg',
      () => {
        const resultado =
          obtenerInfusion(
            30,
            'Nitroprusiato'
          );

        expect(
          resultado.volumenPreparacionMl
        ).toBe(50);

        expect(
          resultado.dosisA1MlHr
        ).toBeCloseTo(0.5);
      }
    );

    test(
      'Nitroprusiato usa 100 ml sobre 30 kg',
      () => {
        const resultado =
          obtenerInfusion(
            31,
            'Nitroprusiato'
          );

        expect(
          resultado.volumenPreparacionMl
        ).toBe(100);

        expect(
          resultado.dosisA1MlHr
        ).toBeCloseTo(0.5);
      }
    );

    // --------------------------------------------------
    // PROPOFOL
    // --------------------------------------------------

    test(
      'Propofol 1% calcula dosis según peso',
      () => {
        const resultado =
          obtenerInfusion(
            5,
            'Propofol 1%'
          );

        expect(
          resultado.dosisA1MlHr
        ).toBeCloseTo(2);
      }
    );

    test(
      'Propofol 2% calcula dosis según peso',
      () => {
        const resultado =
          obtenerInfusion(
            5,
            'Propofol 2%'
          );

        expect(
          resultado.dosisA1MlHr
        ).toBeCloseTo(4);
      }
    );

    // --------------------------------------------------
    // PROSTAGLANDINA E1
    // --------------------------------------------------

    test(
      'Prostaglandina E1 permanece bloqueada',
      () => {
        const resultado =
          obtenerInfusion(
            5,
            'Prostaglandina E1'
          );

        expect(
          resultado.estado
        ).toBe('bloqueada');

        expect(
          resultado.factorPeso
        ).toBeNull();

        expect(
          resultado.cantidadPreparacion
        ).toBeNull();

        expect(
          resultado.observacion
        ).toContain('x30');

        expect(
          resultado.observacion
        ).toContain('x60');
      }
    );

    // --------------------------------------------------
    // FILAS INFORMATIVAS
    // --------------------------------------------------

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
        ).toBe('informativa');

        expect(
          resultado.cantidadPreparacion
        ).toBeNull();
      }
    );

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
        ).toBe('informativa');

        expect(
          resultado.rangoDosis
        ).toBe('0,05 - 0,5');
      }
    );
  }
);