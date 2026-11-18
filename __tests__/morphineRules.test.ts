import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  calcularMorfina,
} from '../src/domain/medications/morphineRules';

describe(
  'Morfina pediátrica',
  () => {

    // ==================================================
    // MENOR DE 1 MES
    // ==================================================

    test(
      'menor de 1 mes utiliza 0.025 mg/kg',
      () => {

        const resultado =
          calcularMorfina(
            4,
            'menor-1-mes'
          );

        expect(
          resultado.dosisMgKg
        ).toBe(
          0.025
        );

        expect(
          resultado.dosisFinalMg
        ).toBeCloseTo(
          0.1
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.1
        );
      }
    );

    // ==================================================
    // 1 A 12 MESES
    // ==================================================

    test(
      '1 a 12 meses utiliza 0.05 mg/kg',
      () => {

        const resultado =
          calcularMorfina(
            8,
            '1-12-meses'
          );

        expect(
          resultado.dosisMgKg
        ).toBe(
          0.05
        );

        expect(
          resultado.dosisFinalMg
        ).toBeCloseTo(
          0.4
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.4
        );
      }
    );

    // ==================================================
    // MAYOR DE 12 MESES
    // ==================================================

    test(
      'mayor de 12 meses utiliza referencia inicial de 0.1 mg/kg',
      () => {

        const resultado =
          calcularMorfina(
            20,
            'mayor-12-meses'
          );

        expect(
          resultado.dosisMgKg
        ).toBe(
          0.1
        );

        expect(
          resultado.dosisFinalMg
        ).toBeCloseTo(
          2
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          2
        );
      }
    );

    test(
      'mayor de 12 meses aplica máximo de referencia de 10 mg',
      () => {

        const resultado =
          calcularMorfina(
            120,
            'mayor-12-meses'
          );

        expect(
          resultado.dosisCalculadaMg
        ).toBeCloseTo(
          12
        );

        expect(
          resultado.dosisFinalMg
        ).toBe(
          10
        );

        expect(
          resultado.volumenMl
        ).toBe(
          10
        );
      }
    );

    // ==================================================
    // PREPARACIÓN
    // ==================================================

    test(
      'utiliza concentración institucional de referencia de 1 mg/ml',
      () => {

        const resultado =
          calcularMorfina(
            10,
            'mayor-12-meses'
          );

        expect(
          resultado.concentracionMgMl
        ).toBe(
          1
        );

        expect(
          resultado.dosisFinalMg
        ).toBe(
          1
        );

        expect(
          resultado.volumenMl
        ).toBe(
          1
        );
      }
    );

    // ==================================================
    // SEGURIDAD
    // ==================================================

    test(
      'incluye monitorización respiratoria y sedación',
      () => {

        const resultado =
          calcularMorfina(
            10,
            'mayor-12-meses'
          );

        expect(
          resultado.monitorizacion
        ).toContain(
          'frecuencia respiratoria'
        );

        expect(
          resultado.monitorizacion
        ).toContain(
          'sedación'
        );

        expect(
          resultado.monitorizacion
        ).toContain(
          'saturación'
        );
      }
    );

    test(
      'lactantes reciben advertencia de vigilancia reforzada',
      () => {

        const resultado =
          calcularMorfina(
            5,
            '1-12-meses'
          );

        expect(
          resultado.advertencia
        ).toContain(
          'vigilancia cardiorrespiratoria'
        );
      }
    );

    // ==================================================
    // PESOS INVÁLIDOS
    // ==================================================

    test(
      'rechaza peso cero',
      () => {

        expect(
          () =>
            calcularMorfina(
              0,
              'mayor-12-meses'
            )
        ).toThrow();
      }
    );

    test(
      'rechaza peso negativo',
      () => {

        expect(
          () =>
            calcularMorfina(
              -5,
              'mayor-12-meses'
            )
        ).toThrow();
      }
    );
  }
);