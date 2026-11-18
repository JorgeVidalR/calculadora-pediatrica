import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  GUIA_REANIMACION_AHA_2025,
} from '../src/domain/reanimation/resuscitationGuidance';

// ==================================================
// GUÍA DE REANIMACIÓN PEDIÁTRICA
// ==================================================

describe(
  'Guía de reanimación pediátrica AHA/AAP 2025',
  () => {

    // ==================================================
    // ADRENALINA
    // ==================================================

    test(
      'adrenalina IV/IO usa 0.01 mg/kg',
      () => {

        expect(
          GUIA_REANIMACION_AHA_2025
            .adrenalinaIvIo
            .dosisMgKg
        ).toBe(
          0.01
        );
      }
    );

    test(
      'adrenalina IV/IO usa concentración de 0.1 mg/ml',
      () => {

        expect(
          GUIA_REANIMACION_AHA_2025
            .adrenalinaIvIo
            .concentracionMgMl
        ).toBe(
          0.1
        );
      }
    );

    test(
      'adrenalina tiene dosis máxima de 1 mg',
      () => {

        expect(
          GUIA_REANIMACION_AHA_2025
            .adrenalinaIvIo
            .dosisMaximaMg
        ).toBe(
          1
        );
      }
    );

    test(
      'adrenalina se repite cada 3 a 5 minutos',
      () => {

        expect(
          GUIA_REANIMACION_AHA_2025
            .adrenalinaIvIo
            .intervaloMinutosMinimo
        ).toBe(
          3
        );

        expect(
          GUIA_REANIMACION_AHA_2025
            .adrenalinaIvIo
            .intervaloMinutosMaximo
        ).toBe(
          5
        );
      }
    );

    // ==================================================
    // CARDIOVERSIÓN
    // ==================================================

    test(
      'cardioversión comienza entre 0.5 y 1 J/kg',
      () => {

        expect(
          GUIA_REANIMACION_AHA_2025
            .cardioversionSincronizada
            .energiaInicialMinJkg
        ).toBe(
          0.5
        );

        expect(
          GUIA_REANIMACION_AHA_2025
            .cardioversionSincronizada
            .energiaInicialMaxJkg
        ).toBe(
          1
        );
      }
    );

    test(
      'cardioversión aumenta a 2 J/kg si no es efectiva',
      () => {

        expect(
          GUIA_REANIMACION_AHA_2025
            .cardioversionSincronizada
            .energiaSiguienteJkg
        ).toBe(
          2
        );
      }
    );

    // ==================================================
    // DESFIBRILACIÓN
    // ==================================================

    test(
      'primera desfibrilación usa 2 J/kg',
      () => {

        expect(
          GUIA_REANIMACION_AHA_2025
            .desfibrilacion
            .primeraDescargaJkg
        ).toBe(
          2
        );
      }
    );

    test(
      'segunda desfibrilación usa 4 J/kg',
      () => {

        expect(
          GUIA_REANIMACION_AHA_2025
            .desfibrilacion
            .segundaDescargaJkg
        ).toBe(
          4
        );
      }
    );

    test(
      'desfibrilación no supera 10 J/kg según referencia',
      () => {

        expect(
          GUIA_REANIMACION_AHA_2025
            .desfibrilacion
            .maximoJkg
        ).toBe(
          10
        );
      }
    );

    // ==================================================
    // TRAZABILIDAD
    // ==================================================

    test(
      'mantiene referencia AHA/AAP 2025',
      () => {

        expect(
          GUIA_REANIMACION_AHA_2025
            .referencia
            .version
        ).toBe(
          '2025'
        );

        expect(
          GUIA_REANIMACION_AHA_2025
            .referencia
            .organizacion
        ).toContain(
          'American Heart Association'
        );
      }
    );
  }
);