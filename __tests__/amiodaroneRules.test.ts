import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  calcularAmiodaronaParo,
  GUIA_AMIODARONA_AHA_2025,
} from '../src/domain/medications/amiodaroneRules';

// ==================================================
// TESTS
// ==================================================

describe(
  'Amiodarona en paro pediátrico',
  () => {

    // ==================================================
    // REFERENCIA
    // ==================================================

    test(
      'utiliza referencia AHA/AAP 2025',
      () => {

        expect(
          GUIA_AMIODARONA_AHA_2025
            .referencia
            .version
        ).toBe(
          '2025'
        );

        expect(
          GUIA_AMIODARONA_AHA_2025
            .indicacion
        ).toBe(
          'FV / TV sin pulso refractaria'
        );
      }
    );

    // ==================================================
    // CONCENTRACIÓN
    // ==================================================

    test(
      'utiliza concentración registrada de 5 mg/ml',
      () => {

        const resultado =
          calcularAmiodaronaParo(
            5
          );

        expect(
          resultado.concentracionMgMl
        ).toBe(
          5
        );
      }
    );

    // ==================================================
    // DOSIS INICIAL
    // ==================================================

    test(
      'dosis inicial utiliza 5 mg/kg',
      () => {

        const resultado =
          calcularAmiodaronaParo(
            5
          );

        expect(
          resultado
            .dosisInicial
            .dosisMgKg
        ).toBe(
          5
        );

        expect(
          resultado
            .dosisInicial
            .dosisFinalMg
        ).toBe(
          25
        );

        expect(
          resultado
            .dosisInicial
            .volumenMl
        ).toBe(
          5
        );

        expect(
          resultado
            .dosisInicial
            .dosisMaximaMg
        ).toBe(
          300
        );
      }
    );

    // ==================================================
    // MÁXIMO DOSIS INICIAL
    // ==================================================

    test(
      'dosis inicial llega a 300 mg exactamente a 60 kg',
      () => {

        const resultado =
          calcularAmiodaronaParo(
            60
          );

        expect(
          resultado
            .dosisInicial
            .dosisFinalMg
        ).toBe(
          300
        );

        expect(
          resultado
            .dosisInicial
            .volumenMl
        ).toBe(
          60
        );

        expect(
          resultado
            .dosisInicial
            .limitadaPorMaximo
        ).toBe(
          false
        );
      }
    );

    test(
      'dosis inicial no supera 300 mg',
      () => {

        const resultado =
          calcularAmiodaronaParo(
            70
          );

        expect(
          resultado
            .dosisInicial
            .dosisCalculadaMg
        ).toBe(
          350
        );

        expect(
          resultado
            .dosisInicial
            .dosisFinalMg
        ).toBe(
          300
        );

        expect(
          resultado
            .dosisInicial
            .limitadaPorMaximo
        ).toBe(
          true
        );
      }
    );

    // ==================================================
    // SEGUNDA DOSIS
    // ==================================================

    test(
      'segunda dosis mantiene 5 mg/kg con máximo de 150 mg',
      () => {

        const resultado =
          calcularAmiodaronaParo(
            5
          );

        expect(
          resultado
            .segundaDosis
            .dosisMgKg
        ).toBe(
          5
        );

        expect(
          resultado
            .segundaDosis
            .dosisFinalMg
        ).toBe(
          25
        );

        expect(
          resultado
            .segundaDosis
            .volumenMl
        ).toBe(
          5
        );

        expect(
          resultado
            .segundaDosis
            .dosisMaximaMg
        ).toBe(
          150
        );
      }
    );

    test(
      'segunda dosis no supera 150 mg',
      () => {

        const resultado =
          calcularAmiodaronaParo(
            40
          );

        expect(
          resultado
            .segundaDosis
            .dosisCalculadaMg
        ).toBe(
          200
        );

        expect(
          resultado
            .segundaDosis
            .dosisFinalMg
        ).toBe(
          150
        );

        expect(
          resultado
            .segundaDosis
            .volumenMl
        ).toBe(
          30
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
    // TERCERA DOSIS
    // ==================================================

    test(
      'tercera dosis también utiliza máximo de 150 mg',
      () => {

        const resultado =
          calcularAmiodaronaParo(
            40
          );

        expect(
          resultado
            .terceraDosis
            .dosisFinalMg
        ).toBe(
          150
        );

        expect(
          resultado
            .terceraDosis
            .volumenMl
        ).toBe(
          30
        );

        expect(
          resultado
            .terceraDosis
            .dosisMaximaMg
        ).toBe(
          150
        );
      }
    );

    // ==================================================
    // NÚMERO DE DOSIS
    // ==================================================

    test(
      'define máximo de tres dosis totales',
      () => {

        expect(
          GUIA_AMIODARONA_AHA_2025
            .numeroMaximoDosis
        ).toBe(
          3
        );
      }
    );

    // ==================================================
    // VÍA
    // ==================================================

    test(
      'indica vía IV o IO',
      () => {

        const resultado =
          calcularAmiodaronaParo(
            10
          );

        expect(
          resultado.via
        ).toBe(
          'IV / IO'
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
            calcularAmiodaronaParo(
              0
            )
        ).toThrow();

        expect(
          () =>
            calcularAmiodaronaParo(
              -5
            )
        ).toThrow();
      }
    );
  }
);