import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  obtenerEquipamiento,
} from '../src/domain/equipment/equipment';

// ==================================================
// TESTS DE EQUIPAMIENTO
// ==================================================

describe(
  'Equipamiento según Hoja de PARO',
  () => {

    // ==================================================
    // LÍMITE INFERIOR
    // ==================================================

    test(
      'no entrega equipamiento bajo 0.5 kg',
      () => {

        const resultado =
          obtenerEquipamiento(
            0.49
          );

        expect(
          resultado
        ).toBeNull();
      }
    );

    test(
      'utiliza la primera referencia exactamente a 0.5 kg',
      () => {

        const resultado =
          obtenerEquipamiento(
            0.5
          );

        expect(
          resultado
        ).not.toBeNull();

        expect(
          resultado?.pesoReferencia
        ).toBe(
          0.5
        );

        expect(
          resultado?.edadReferencia
        ).toBe(
          'RNPT'
        );

        expect(
          resultado?.tet
        ).toBe(
          2
        );

        expect(
          resultado?.distanciaLabio
        ).toBe(
          5
        );

        expect(
          resultado?.distanciaNariz
        ).toBe(
          6
        );

        expect(
          resultado?.hojaLaringoscopio
        ).toBe(
          'O'
        );
      }
    );

    // ==================================================
    // SELECCIÓN DE FILA INFERIOR
    // ==================================================

    test(
      'usa la referencia inferior más cercana entre 0.5 y 0.75 kg',
      () => {

        const resultado =
          obtenerEquipamiento(
            0.74
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          0.5
        );
      }
    );

    test(
      'cambia de referencia exactamente a 0.75 kg',
      () => {

        const resultado =
          obtenerEquipamiento(
            0.75
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          0.75
        );

        expect(
          resultado?.tet
        ).toBe(
          2.5
        );
      }
    );

    // ==================================================
    // LACTANTES
    // ==================================================

    test(
      '4.5 kg utiliza la referencia de 4.15 kg',
      () => {

        const resultado =
          obtenerEquipamiento(
            4.5
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          4.15
        );

        expect(
          resultado?.edadReferencia
        ).toBe(
          '1m'
        );
      }
    );

    test(
      '4.95 kg utiliza exactamente la referencia de 2 meses',
      () => {

        const resultado =
          obtenerEquipamiento(
            4.95
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          4.95
        );

        expect(
          resultado?.edadReferencia
        ).toBe(
          '2m'
        );
      }
    );

    test(
      '9.99 kg mantiene la referencia de 9.55 kg',
      () => {

        const resultado =
          obtenerEquipamiento(
            9.99
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          9.55
        );

        expect(
          resultado?.edadReferencia
        ).toBe(
          '11m'
        );
      }
    );

    // ==================================================
    // 1 AÑO
    // ==================================================

    test(
      '10 kg utiliza exactamente la referencia de 1 año',
      () => {

        const resultado =
          obtenerEquipamiento(
            10
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          10
        );

        expect(
          resultado?.edadReferencia
        ).toBe(
          '1 año'
        );

        expect(
          resultado?.tet
        ).toBe(
          4.5
        );

        expect(
          resultado?.sng
        ).toBe(
          10
        );

        expect(
          resultado?.sondaPleural
        ).toBe(
          '14 - 18'
        );
      }
    );

    test(
      '11.99 kg todavía utiliza la referencia de 10 kg',
      () => {

        const resultado =
          obtenerEquipamiento(
            11.99
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          10
        );
      }
    );

    test(
      '12 kg cambia a la referencia de 2 años',
      () => {

        const resultado =
          obtenerEquipamiento(
            12
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          12
        );

        expect(
          resultado?.edadReferencia
        ).toBe(
          '2 años'
        );

        expect(
          resultado?.hojaLaringoscopio
        ).toBe(
          '2'
        );
      }
    );

    // ==================================================
    // EDAD ESCOLAR
    // ==================================================

    test(
      '23.99 kg utiliza la referencia de 20 kg',
      () => {

        const resultado =
          obtenerEquipamiento(
            23.99
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          20
        );

        expect(
          resultado?.edadReferencia
        ).toBe(
          '6 años'
        );
      }
    );

    test(
      '24 kg cambia a la referencia de 7 años',
      () => {

        const resultado =
          obtenerEquipamiento(
            24
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          24
        );

        expect(
          resultado?.edadReferencia
        ).toBe(
          '7 años'
        );

        expect(
          resultado?.tet
        ).toBe(
          6
        );
      }
    );

    // ==================================================
    // ALREDEDOR DE 30 KG
    // ==================================================

    test(
      '30 kg utiliza la referencia inferior de 28 kg',
      () => {

        const resultado =
          obtenerEquipamiento(
            30
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          28
        );

        expect(
          resultado?.edadReferencia
        ).toBe(
          '9 años'
        );

        expect(
          resultado?.tet
        ).toBe(
          6.5
        );

        expect(
          resultado?.distanciaLabio
        ).toBe(
          16
        );

        expect(
          resultado?.distanciaNariz
        ).toBe(
          20
        );

        expect(
          resultado?.hojaLaringoscopio
        ).toBe(
          '3'
        );
      }
    );

    test(
      '31.99 kg continúa usando la referencia de 28 kg',
      () => {

        const resultado =
          obtenerEquipamiento(
            31.99
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          28
        );
      }
    );

    test(
      '32 kg cambia exactamente a la referencia de 10 años',
      () => {

        const resultado =
          obtenerEquipamiento(
            32
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          32
        );

        expect(
          resultado?.edadReferencia
        ).toBe(
          '10 años'
        );

        expect(
          resultado?.distanciaLabio
        ).toBe(
          17
        );

        expect(
          resultado?.distanciaNariz
        ).toBe(
          21
        );
      }
    );

    // ==================================================
    // ADOLESCENCIA
    // ==================================================

    test(
      '50 kg utiliza la referencia inferior de 42 kg',
      () => {

        const resultado =
          obtenerEquipamiento(
            50
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          42
        );

        expect(
          resultado?.edadReferencia
        ).toBe(
          '13 años'
        );
      }
    );

    test(
      '51 kg utiliza exactamente la referencia de 14 años',
      () => {

        const resultado =
          obtenerEquipamiento(
            51
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          51
        );

        expect(
          resultado?.edadReferencia
        ).toBe(
          '14 años'
        );

        expect(
          resultado?.tet
        ).toBe(
          7.5
        );

        expect(
          resultado?.sondaFoley
        ).toBe(
          16
        );
      }
    );

    // ==================================================
    // ADULTO
    // ==================================================

    test(
      '60 kg utiliza la primera referencia de adulto',
      () => {

        const resultado =
          obtenerEquipamiento(
            60
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          60
        );

        expect(
          resultado?.edadReferencia
        ).toBe(
          'adulto'
        );

        expect(
          resultado?.tet
        ).toBe(
          8
        );
      }
    );

    test(
      '70 kg utiliza la última referencia disponible',
      () => {

        const resultado =
          obtenerEquipamiento(
            70
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          70
        );

        expect(
          resultado?.tet
        ).toBe(
          9
        );

        expect(
          resultado?.distanciaLabio
        ).toBe(
          21
        );

        expect(
          resultado?.distanciaNariz
        ).toBe(
          25
        );
      }
    );

    test(
      'sobre 70 kg mantiene la última referencia disponible',
      () => {

        const resultado =
          obtenerEquipamiento(
            100
          );

        expect(
          resultado?.pesoReferencia
        ).toBe(
          70
        );

        expect(
          resultado?.edadReferencia
        ).toBe(
          'adulto'
        );

        expect(
          resultado?.tet
        ).toBe(
          9
        );
      }
    );
  }
);