import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  edadDentroDeRangoEstimacion,
  estimarPeso,
} from '../src/domain/patient/estimatedWeight';

describe(
  'Estimación de peso',
  () => {

    test(
      'el método por edad permanece pendiente mientras no exista tabla clínica',
      () => {
        const resultado =
          estimarPeso({
            metodo: 'edad',
            edadAnios: 4,
            edadMeses: 0,
          });

        expect(
          resultado.estado
        ).toBe('pendiente');

        expect(
          resultado.pesoKg
        ).toBeNull();

        expect(
          resultado.metodo
        ).toBe('edad');

        expect(
          resultado.trazabilidad
        ).not.toBeNull();

        expect(
          resultado.trazabilidad?.metodo
        ).toBe('edad');

        expect(
          resultado.trazabilidad?.estado
        ).toBe(
          'pendiente-validacion'
        );
      }
    );

    test(
      'el método por estatura y sexo permanece pendiente mientras no exista tabla clínica',
      () => {
        const resultado =
          estimarPeso({
            metodo:
              'estatura-sexo',

            edadAnios: 4,
            edadMeses: 0,

            estaturaCm: 104,

            sexo: 'masculino',
          });

        expect(
          resultado.estado
        ).toBe('pendiente');

        expect(
          resultado.pesoKg
        ).toBeNull();

        expect(
          resultado.metodo
        ).toBe(
          'estatura-sexo'
        );

        expect(
          resultado.trazabilidad
            ?.metodo
        ).toBe(
          'estatura-sexo'
        );

        expect(
          resultado.trazabilidad
            ?.estado
        ).toBe(
          'pendiente-validacion'
        );
      }
    );

    test(
      'no inventa un peso para paciente femenino',
      () => {
        const resultado =
          estimarPeso({
            metodo:
              'estatura-sexo',

            edadAnios: 8,
            edadMeses: 6,

            estaturaCm: 130,

            sexo: 'femenino',
          });

        expect(
          resultado.estado
        ).toBe('pendiente');

        expect(
          resultado.pesoKg
        ).toBeNull();

        expect(
          resultado.metodo
        ).toBe(
          'estatura-sexo'
        );
      }
    );

    test(
      'permite representar edad en meses para un lactante',
      () => {
        const resultado =
          estimarPeso({
            metodo: 'edad',

            edadAnios: 0,
            edadMeses: 6,
          });

        expect(
          resultado.estado
        ).toBe('pendiente');

        expect(
          resultado.pesoKg
        ).toBeNull();

        expect(
          resultado.metodo
        ).toBe('edad');
      }
    );

    test(
      'acepta 17 años y 11 meses',
      () => {
        const resultado =
          edadDentroDeRangoEstimacion(
            17,
            11
          );

        expect(
          resultado
        ).toBe(true);
      }
    );

    test(
      'rechaza 18 años',
      () => {
        const resultado =
          edadDentroDeRangoEstimacion(
            18,
            0
          );

        expect(
          resultado
        ).toBe(false);
      }
    );

    test(
      'bloquea estimación por edad desde los 18 años',
      () => {
        const resultado =
          estimarPeso({
            metodo: 'edad',

            edadAnios: 18,
            edadMeses: 0,
          });

        expect(
          resultado.estado
        ).toBe('pendiente');

        expect(
          resultado.pesoKg
        ).toBeNull();

        expect(
          resultado.observacion
        ).toContain(
          '17 años y 11 meses'
        );
      }
    );

    test(
      'bloquea estimación por estatura y sexo desde los 18 años',
      () => {
        const resultado =
          estimarPeso({
            metodo:
              'estatura-sexo',

            edadAnios: 18,
            edadMeses: 0,

            estaturaCm: 170,

            sexo: 'masculino',
          });

        expect(
          resultado.estado
        ).toBe('pendiente');

        expect(
          resultado.pesoKg
        ).toBeNull();

        expect(
          resultado.observacion
        ).toContain(
          '17 años y 11 meses'
        );
      }
    );
  }
);