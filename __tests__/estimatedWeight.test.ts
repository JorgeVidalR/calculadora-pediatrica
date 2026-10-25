import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  convertirEdadAMeses,
  edadDentroDeRangoEstimacion,
  estimarPeso,
  obtenerMetodoReferenciaOMS,
} from '../src/domain/patient/estimatedWeight';

describe(
  'Estimación de peso con referencias OMS',
  () => {

    // ==================================================
    // VALIDACIÓN DEL RANGO DE EDAD
    // ==================================================

    test(
      'acepta 17 años y 11 meses',
      () => {
        expect(
          edadDentroDeRangoEstimacion(
            17,
            11
          )
        ).toBe(true);
      }
    );

    test(
      'rechaza 18 años',
      () => {
        expect(
          edadDentroDeRangoEstimacion(
            18,
            0
          )
        ).toBe(false);
      }
    );

    test(
      'rechaza meses mayores a 11',
      () => {
        expect(
          edadDentroDeRangoEstimacion(
            8,
            12
          )
        ).toBe(false);
      }
    );

    test(
      'rechaza edad negativa',
      () => {
        expect(
          edadDentroDeRangoEstimacion(
            -1,
            0
          )
        ).toBe(false);
      }
    );

    // ==================================================
    // CONVERSIÓN DE EDAD
    // ==================================================

    test(
      'convierte correctamente edad a meses',
      () => {
        expect(
          convertirEdadAMeses(
            8,
            6
          )
        ).toBe(102);
      }
    );

    // ==================================================
    // SELECCIÓN AUTOMÁTICA DE REFERENCIA
    // ==================================================

    test(
      'usa peso para longitud a los 23 meses',
      () => {
        expect(
          obtenerMetodoReferenciaOMS(
            1,
            11
          )
        ).toBe(
          'peso-longitud'
        );
      }
    );

    test(
      'usa peso para estatura desde los 24 meses',
      () => {
        expect(
          obtenerMetodoReferenciaOMS(
            2,
            0
          )
        ).toBe(
          'peso-estatura'
        );
      }
    );

    test(
      'usa peso para estatura a los 60 meses',
      () => {
        expect(
          obtenerMetodoReferenciaOMS(
            5,
            0
          )
        ).toBe(
          'peso-estatura'
        );
      }
    );

    test(
      'usa IMC para edad desde los 61 meses',
      () => {
        expect(
          obtenerMetodoReferenciaOMS(
            5,
            1
          )
        ).toBe(
          'imc-edad'
        );
      }
    );

    // ==================================================
    // VALIDACIÓN EXACTA OMS 2006
    // PESO PARA LONGITUD
    // ==================================================

    test(
      'reproduce referencia OMS para niña de 75 cm de longitud',
      () => {
        const resultado =
          estimarPeso({
            metodo:
              'oms-referencia',

            edadAnios: 1,
            edadMeses: 0,

            estaturaCm: 75,

            sexo:
              'femenino',
          });

        expect(
          resultado.estado
        ).toBe(
          'calculado'
        );

        expect(
          resultado.metodoReferenciaOMS
        ).toBe(
          'peso-longitud'
        );

        // OMS:
        // longitud 75.0 cm
        // M = 9.1490 kg
        //
        // La aplicación redondea
        // a un decimal.

        expect(
          resultado.pesoKg
        ).toBe(9.1);

        expect(
          resultado.referenciaOMS
            ?.version
        ).toContain(
          '2006'
        );
      }
    );

    // ==================================================
    // VALIDACIÓN EXACTA OMS 2006
    // PESO PARA ESTATURA
    // ==================================================

    test(
      'reproduce referencia OMS para niño de 105 cm de estatura',
      () => {
        const resultado =
          estimarPeso({
            metodo:
              'oms-referencia',

            edadAnios: 4,
            edadMeses: 0,

            estaturaCm: 105,

            sexo:
              'masculino',
          });

        expect(
          resultado.estado
        ).toBe(
          'calculado'
        );

        expect(
          resultado.metodoReferenciaOMS
        ).toBe(
          'peso-estatura'
        );

        // OMS:
        // estatura 105.0 cm
        // M = 16.8454 kg
        //
        // Redondeado a un decimal:
        // 16.8 kg

        expect(
          resultado.pesoKg
        ).toBe(16.8);

        expect(
          resultado.referenciaOMS
            ?.version
        ).toContain(
          '2006'
        );
      }
    );

    // ==================================================
    // VALIDACIÓN EXACTA OMS 2007
    // NIÑO DE 8 AÑOS
    // ==================================================

    test(
      'calcula correctamente peso de referencia para niño de 8 años y 130 cm',
      () => {
        const resultado =
          estimarPeso({
            metodo:
              'oms-referencia',

            edadAnios: 8,
            edadMeses: 0,

            estaturaCm: 130,

            sexo:
              'masculino',
          });

        expect(
          resultado.estado
        ).toBe(
          'calculado'
        );

        expect(
          resultado.metodoReferenciaOMS
        ).toBe(
          'imc-edad'
        );

        // OMS a los 96 meses:
        //
        // M IMC = 15.7368
        //
        // Estatura:
        // 130 cm = 1.30 m
        //
        // Peso =
        // 15.7368 × 1.30²
        //
        // = 26.595192 kg
        //
        // Redondeado:
        // 26.6 kg

        expect(
          resultado.pesoKg
        ).toBe(26.6);

        expect(
          resultado.referenciaOMS
            ?.version
        ).toContain(
          '2007'
        );
      }
    );

    // ==================================================
    // VALIDACIÓN EXACTA OMS 2007
    // LÍMITE DE LA APLICACIÓN
    // ==================================================

    test(
      'calcula correctamente peso de referencia a los 17 años y 11 meses',
      () => {
        const resultado =
          estimarPeso({
            metodo:
              'oms-referencia',

            edadAnios: 17,
            edadMeses: 11,

            estaturaCm: 170,

            sexo:
              'femenino',
          });

        expect(
          resultado.estado
        ).toBe(
          'calculado'
        );

        expect(
          resultado.metodoReferenciaOMS
        ).toBe(
          'imc-edad'
        );

        // OMS a los 215 meses:
        //
        // M IMC = 21.2444
        //
        // Estatura:
        // 170 cm = 1.70 m
        //
        // Peso =
        // 21.2444 × 1.70²
        //
        // = 61.396316 kg
        //
        // Redondeado:
        // 61.4 kg

        expect(
          resultado.pesoKg
        ).toBe(61.4);

        expect(
          resultado.referenciaOMS
            ?.version
        ).toContain(
          '2007'
        );
      }
    );

    // ==================================================
    // BLOQUEO A LOS 18 AÑOS
    // ==================================================

    test(
      'bloquea la estimación desde los 18 años',
      () => {
        const resultado =
          estimarPeso({
            metodo:
              'oms-referencia',

            edadAnios: 18,
            edadMeses: 0,

            estaturaCm: 170,

            sexo:
              'femenino',
          });

        expect(
          resultado.estado
        ).toBe(
          'pendiente'
        );

        expect(
          resultado.pesoKg
        ).toBeNull();

        expect(
          resultado.metodoReferenciaOMS
        ).toBeNull();

        expect(
          resultado.observacion
        ).toContain(
          '17 años y 11 meses'
        );
      }
    );

    // ==================================================
    // ESTATURA INVÁLIDA
    // ==================================================

    test(
      'rechaza estatura igual a cero',
      () => {
        const resultado =
          estimarPeso({
            metodo:
              'oms-referencia',

            edadAnios: 8,
            edadMeses: 0,

            estaturaCm: 0,

            sexo:
              'masculino',
          });

        expect(
          resultado.estado
        ).toBe(
          'pendiente'
        );

        expect(
          resultado.pesoKg
        ).toBeNull();
      }
    );

    test(
      'rechaza estatura negativa',
      () => {
        const resultado =
          estimarPeso({
            metodo:
              'oms-referencia',

            edadAnios: 8,
            edadMeses: 0,

            estaturaCm: -130,

            sexo:
              'masculino',
          });

        expect(
          resultado.estado
        ).toBe(
          'pendiente'
        );

        expect(
          resultado.pesoKg
        ).toBeNull();
      }
    );
  }
);