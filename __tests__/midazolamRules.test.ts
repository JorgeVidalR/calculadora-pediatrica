import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  calcularMidazolamConvulsion,
  GUIA_MIDAZOLAM_CONVULSION,
} from '../src/domain/medications/midazolamRules';

// ==================================================
// TESTS
// ==================================================

describe(
  'Midazolam para convulsión pediátrica',
  () => {

    // ==================================================
    // REFERENCIA
    // ==================================================

    test(
      'define la indicación clínica',
      () => {

        expect(
          GUIA_MIDAZOLAM_CONVULSION
            .indicacion
        ).toBe(
          'Convulsión aguda pediátrica'
        );
      }
    );

    // ==================================================
    // IV / IM / IO
    // ==================================================

    test(
      'calcula 0.15 mg/kg para vía IV, IM o IO',
      () => {

        const resultado =
          calcularMidazolamConvulsion(
            5,
            'iv-im-io'
          );

        expect(
          resultado.dosisMgKg
        ).toBe(
          0.15
        );

        expect(
          resultado.dosisCalculadaMg
        ).toBeCloseTo(
          0.75
        );

        expect(
          resultado.dosisFinalMg
        ).toBeCloseTo(
          0.75
        );

        expect(
          resultado.dosisMaximaMg
        ).toBe(
          10
        );

        expect(
          resultado.limitadaPorMaximo
        ).toBe(
          false
        );
      }
    );

    // ==================================================
    // BUCAL / INTRANASAL
    // ==================================================

    test(
      'calcula 0.3 mg/kg para vía bucal o intranasal',
      () => {

        const resultado =
          calcularMidazolamConvulsion(
            5,
            'bucal-intranasal'
          );

        expect(
          resultado.dosisMgKg
        ).toBe(
          0.3
        );

        expect(
          resultado.dosisCalculadaMg
        ).toBeCloseTo(
          1.5
        );

        expect(
          resultado.dosisFinalMg
        ).toBeCloseTo(
          1.5
        );

        expect(
          resultado.dosisMaximaMg
        ).toBe(
          10
        );

        expect(
          resultado.limitadaPorMaximo
        ).toBe(
          false
        );
      }
    );

    // ==================================================
    // DOSIS MÁXIMA
    // ==================================================

    test(
      'limita vía bucal o intranasal a 10 mg',
      () => {

        const resultado =
          calcularMidazolamConvulsion(
            40,
            'bucal-intranasal'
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
          resultado.limitadaPorMaximo
        ).toBe(
          true
        );
      }
    );

    test(
      'limita vía IV, IM o IO a 10 mg',
      () => {

        const resultado =
          calcularMidazolamConvulsion(
            100,
            'iv-im-io'
          );

        expect(
          resultado.dosisCalculadaMg
        ).toBeCloseTo(
          15
        );

        expect(
          resultado.dosisFinalMg
        ).toBe(
          10
        );

        expect(
          resultado.limitadaPorMaximo
        ).toBe(
          true
        );
      }
    );

    // ==================================================
    // PESO INVÁLIDO
    // ==================================================

    test(
      'rechaza un peso igual o menor que cero',
      () => {

        expect(
          () =>
            calcularMidazolamConvulsion(
              0,
              'iv-im-io'
            )
        ).toThrow();

        expect(
          () =>
            calcularMidazolamConvulsion(
              -5,
              'bucal-intranasal'
            )
        ).toThrow();
      }
    );
  }
);