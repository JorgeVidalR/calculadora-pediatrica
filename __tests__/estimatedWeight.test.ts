import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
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

        expect(
          resultado.trazabilidad?.fuente
        ).toBeNull();

        expect(
          resultado.trazabilidad?.version
        ).toBeNull();
      }
    );

    test(
      'el método por estatura y sexo permanece pendiente mientras no exista tabla clínica',
      () => {
        const resultado =
          estimarPeso({
            metodo:
              'estatura-sexo',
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
          resultado.trazabilidad?.metodo
        ).toBe(
          'estatura-sexo'
        );

        expect(
          resultado.trazabilidad?.estado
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
  }
);