import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  RCP_ALTA_CALIDAD_2025,
} from '../src/domain/reanimation/highQualityCpr';

// ==================================================
// RCP DE ALTA CALIDAD
// ==================================================

describe(
  'RCP pediátrica de alta calidad',
  () => {

    test(
      'usa frecuencia de 100 a 120 compresiones por minuto',
      () => {

        expect(
          RCP_ALTA_CALIDAD_2025
            .frecuenciaCompresiones
            .minimoPorMinuto
        ).toBe(
          100
        );

        expect(
          RCP_ALTA_CALIDAD_2025
            .frecuenciaCompresiones
            .maximoPorMinuto
        ).toBe(
          120
        );
      }
    );

    test(
      'mantiene profundidad aproximada pediátrica',
      () => {

        expect(
          RCP_ALTA_CALIDAD_2025
            .profundidad
            .lactanteAproximadoCm
        ).toBe(
          4
        );

        expect(
          RCP_ALTA_CALIDAD_2025
            .profundidad
            .ninoAproximadoCm
        ).toBe(
          5
        );
      }
    );

    test(
      'cambia reanimador cada 2 minutos',
      () => {

        expect(
          RCP_ALTA_CALIDAD_2025
            .cambioReanimador
            .intervaloMinutos
        ).toBe(
          2
        );
      }
    );

    test(
      'usa relación 30 a 2 con un reanimador',
      () => {

        expect(
          RCP_ALTA_CALIDAD_2025
            .sinViaAereaAvanzada
            .unReanimador
        ).toBe(
          '30 compresiones : 2 ventilaciones.'
        );
      }
    );

    test(
      'usa relación 15 a 2 con dos reanimadores antes de la pubertad',
      () => {

        expect(
          RCP_ALTA_CALIDAD_2025
            .sinViaAereaAvanzada
            .dosReanimadoresPrepubertad
        ).toBe(
          '15 compresiones : 2 ventilaciones.'
        );
      }
    );

    test(
      'con vía aérea avanzada usa ventilación cada 2 a 3 segundos',
      () => {

        expect(
          RCP_ALTA_CALIDAD_2025
            .conViaAereaAvanzada
            .ventilacion
        ).toBe(
          'Administrar 1 ventilación cada 2 a 3 segundos.'
        );
      }
    );

    test(
      'mantiene trazabilidad de la fuente',
      () => {

        expect(
          RCP_ALTA_CALIDAD_2025
            .referencia
            .version
        ).toBe(
          '2025'
        );

        expect(
          RCP_ALTA_CALIDAD_2025
            .referencia
            .organizacion
        ).toContain(
          'American Heart Association'
        );
      }
    );

    test(
      'advierte que no corresponde al algoritmo neonatal',
      () => {

        expect(
          RCP_ALTA_CALIDAD_2025
            .alcance
            .toLowerCase()
        ).toContain(
          'neonatal'
        );
      }
    );
  }
);