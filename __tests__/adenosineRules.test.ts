import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  calcularAdenosinaTsv,
  GUIA_ADENOSINA_AHA_2025,
} from '../src/domain/medications/adenosineRules';

// ==================================================
// TESTS
// ==================================================

describe(
  'Adenosina para TSV pediátrica',
  () => {

    // ==================================================
    // REFERENCIA
    // ==================================================

    test(
      'utiliza referencia AHA/AAP 2025',
      () => {

        expect(
          GUIA_ADENOSINA_AHA_2025
            .referencia
            .version
        ).toBe(
          '2025'
        );

        expect(
          GUIA_ADENOSINA_AHA_2025
            .indicacion
        ).toBe(
          'Taquicardia supraventricular pediátrica'
        );
      }
    );

    // ==================================================
    // CONCENTRACIÓN
    // ==================================================

    test(
      'utiliza concentración de 3 mg/ml',
      () => {

        const resultado =
          calcularAdenosinaTsv(
            5
          );

        expect(
          resultado.concentracionMgMl
        ).toBe(
          3
        );
      }
    );

    // ==================================================
    // PRIMERA DOSIS
    // ==================================================

    test(
      'primera dosis utiliza 0.1 mg/kg',
      () => {

        const resultado =
          calcularAdenosinaTsv(
            5
          );

        expect(
          resultado
            .primeraDosis
            .dosisMgKg
        ).toBe(
          0.1
        );

        expect(
          resultado
            .primeraDosis
            .dosisFinalMg
        ).toBeCloseTo(
          0.5
        );

        expect(
          resultado
            .primeraDosis
            .dosisMaximaMg
        ).toBe(
          6
        );

        expect(
          resultado
            .primeraDosis
            .limitadaPorMaximo
        ).toBe(
          false
        );
      }
    );

    test(
      'primera dosis calcula volumen correctamente',
      () => {

        const resultado =
          calcularAdenosinaTsv(
            5
          );

        expect(
          resultado
            .primeraDosis
            .volumenMl
        ).toBeCloseTo(
          0.1666666667
        );
      }
    );

    // ==================================================
    // SEGUNDA DOSIS
    // ==================================================

    test(
      'segunda dosis utiliza 0.2 mg/kg',
      () => {

        const resultado =
          calcularAdenosinaTsv(
            5
          );

        expect(
          resultado
            .segundaDosis
            .dosisMgKg
        ).toBe(
          0.2
        );

        expect(
          resultado
            .segundaDosis
            .dosisFinalMg
        ).toBeCloseTo(
          1
        );

        expect(
          resultado
            .segundaDosis
            .dosisMaximaMg
        ).toBe(
          12
        );

        expect(
          resultado
            .segundaDosis
            .limitadaPorMaximo
        ).toBe(
          false
        );
      }
    );

    test(
      'segunda dosis calcula volumen correctamente',
      () => {

        const resultado =
          calcularAdenosinaTsv(
            5
          );

        expect(
          resultado
            .segundaDosis
            .volumenMl
        ).toBeCloseTo(
          0.3333333333
        );
      }
    );

    // ==================================================
    // MÁXIMO PRIMERA DOSIS
    // ==================================================

    test(
      'primera dosis llega a 6 mg exactamente a 60 kg',
      () => {

        const resultado =
          calcularAdenosinaTsv(
            60
          );

        expect(
          resultado
            .primeraDosis
            .dosisFinalMg
        ).toBe(
          6
        );

        expect(
          resultado
            .primeraDosis
            .volumenMl
        ).toBe(
          2
        );

        expect(
          resultado
            .primeraDosis
            .limitadaPorMaximo
        ).toBe(
          false
        );
      }
    );

    test(
      'primera dosis no supera 6 mg',
      () => {

        const resultado =
          calcularAdenosinaTsv(
            70
          );

        expect(
          resultado
            .primeraDosis
            .dosisCalculadaMg
        ).toBeCloseTo(
          7
        );

        expect(
          resultado
            .primeraDosis
            .dosisFinalMg
        ).toBe(
          6
        );

        expect(
          resultado
            .primeraDosis
            .volumenMl
        ).toBe(
          2
        );

        expect(
          resultado
            .primeraDosis
            .limitadaPorMaximo
        ).toBe(
          true
        );
      }
    );

    // ==================================================
    // MÁXIMO SEGUNDA DOSIS
    // ==================================================

    test(
      'segunda dosis llega a 12 mg exactamente a 60 kg',
      () => {

        const resultado =
          calcularAdenosinaTsv(
            60
          );

        expect(
          resultado
            .segundaDosis
            .dosisFinalMg
        ).toBe(
          12
        );

        expect(
          resultado
            .segundaDosis
            .volumenMl
        ).toBe(
          4
        );

        expect(
          resultado
            .segundaDosis
            .limitadaPorMaximo
        ).toBe(
          false
        );
      }
    );

    test(
      'segunda dosis no supera 12 mg',
      () => {

        const resultado =
          calcularAdenosinaTsv(
            70
          );

        expect(
          resultado
            .segundaDosis
            .dosisCalculadaMg
        ).toBeCloseTo(
          14
        );

        expect(
          resultado
            .segundaDosis
            .dosisFinalMg
        ).toBe(
          12
        );

        expect(
          resultado
            .segundaDosis
            .volumenMl
        ).toBe(
          4
        );

        expect(
          resultado
            .segundaDosis
            .limitadaPorMaximo
        ).toBe(
          true
        );
      }
    );

    // ==================================================
    // ADMINISTRACIÓN
    // ==================================================

    test(
      'indica vía IV o IO y administración rápida',
      () => {

        const resultado =
          calcularAdenosinaTsv(
            10
          );

        expect(
          resultado.via
        ).toBe(
          'IV / IO'
        );

        expect(
          resultado.administracion
        ).toContain(
          'Bolo rápido'
        );

        expect(
          resultado.administracion
        ).toContain(
          'flush'
        );
      }
    );

    // ==================================================
    // PESO INVÁLIDO
    // ==================================================

    test(
      'rechaza pesos inválidos',
      () => {

        expect(
          () =>
            calcularAdenosinaTsv(
              0
            )
        ).toThrow();

        expect(
          () =>
            calcularAdenosinaTsv(
              -5
            )
        ).toThrow();
      }
    );
  }
);