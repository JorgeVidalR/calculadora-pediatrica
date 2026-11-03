import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  estimarPeso,
} from '../src/domain/patient/estimatedWeight';

import {
  crearPerfilHospital,
} from '../src/domain/patient/weightEstimationProfile';

// ==================================================
// PERFIL DE PRUEBA
// ==================================================

function crearPerfilPrueba() {

  const resultado =
    crearPerfilHospital({

      id:
        'hospital-test',

      nombre:
        'Hospital Test',

      fuente:
        'Hospital',

      version:
        '1',

      fechaImportacion:
        '2026-11-01',

      tablas: {

        pesoLongitud: [
          {
            sexo:
              'femenino',

            longitudCm:
              50,

            pesoKg:
              3.4,
          },

          {
            sexo:
              'masculino',

            longitudCm:
              50,

            pesoKg:
              3.5,
          },
        ],

        pesoEstatura: [
          {
            sexo:
              'femenino',

            estaturaCm:
              90,

            pesoKg:
              12,
          },

          {
            sexo:
              'masculino',

            estaturaCm:
              90,

            pesoKg:
              12.5,
          },
        ],

        imcEdad: [
          {
            sexo:
              'femenino',

            edadMeses:
              61,

            imc:
              15.4,
          },

          {
            sexo:
              'masculino',

            edadMeses:
              61,

            imc:
              15.6,
          },
        ],
      },
    });

  if (
    !resultado.valido
  ) {

    throw new Error(
      'Perfil de prueba inválido.'
    );
  }

  return resultado.perfil;
}

// ==================================================
// TESTS
// ==================================================

describe(
  'Estimación con perfil hospital',
  () => {

    test(
      '0 a 23 meses usa peso por longitud',
      () => {

        const resultado =
          estimarPeso({

            metodo:
              'perfil-hospital',

            edadAnios:
              0,

            edadMeses:
              10,

            estaturaCm:
              50,

            sexo:
              'femenino',

            perfil:
              crearPerfilPrueba(),
          });

        expect(
          resultado.estado
        ).toBe(
          'calculado'
        );

        expect(
          resultado.pesoKg
        ).toBe(
          3.4
        );

        expect(
          resultado.metodoReferencia
        ).toBe(
          'peso-longitud'
        );
      }
    );

    test(
      '24 a 60 meses usa peso por estatura',
      () => {

        const resultado =
          estimarPeso({

            metodo:
              'perfil-hospital',

            edadAnios:
              3,

            edadMeses:
              0,

            estaturaCm:
              90,

            sexo:
              'masculino',

            perfil:
              crearPerfilPrueba(),
          });

        expect(
          resultado.estado
        ).toBe(
          'calculado'
        );

        expect(
          resultado.pesoKg
        ).toBe(
          12.5
        );

        expect(
          resultado.metodoReferencia
        ).toBe(
          'peso-estatura'
        );
      }
    );

    test(
      '61 meses usa IMC para edad',
      () => {

        const resultado =
          estimarPeso({

            metodo:
              'perfil-hospital',

            edadAnios:
              5,

            edadMeses:
              1,

            estaturaCm:
              100,

            sexo:
              'femenino',

            perfil:
              crearPerfilPrueba(),
          });

        expect(
          resultado.estado
        ).toBe(
          'calculado'
        );

        expect(
          resultado.pesoKg
        ).toBe(
          15.4
        );

        expect(
          resultado.metodoReferencia
        ).toBe(
          'imc-edad'
        );
      }
    );

    test(
      'no inventa una longitud intermedia',
      () => {

        const resultado =
          estimarPeso({

            metodo:
              'perfil-hospital',

            edadAnios:
              0,

            edadMeses:
              10,

            estaturaCm:
              50.5,

            sexo:
              'femenino',

            perfil:
              crearPerfilPrueba(),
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
      'no usa referencia del sexo contrario',
      () => {

        const perfil =
          crearPerfilPrueba();

        perfil.tablas
          .pesoLongitud =
          perfil.tablas
            .pesoLongitud
            .filter(
              (
                fila
              ) =>
                fila.sexo ===
                'masculino'
            );

        const resultado =
          estimarPeso({

            metodo:
              'perfil-hospital',

            edadAnios:
              0,

            edadMeses:
              10,

            estaturaCm:
              50,

            sexo:
              'femenino',

            perfil,
          });

        expect(
          resultado.estado
        ).toBe(
          'pendiente'
        );
      }
    );

    test(
      'devuelve metadata del perfil hospital',
      () => {

        const resultado =
          estimarPeso({

            metodo:
              'perfil-hospital',

            edadAnios:
              3,

            edadMeses:
              0,

            estaturaCm:
              90,

            sexo:
              'femenino',

            perfil:
              crearPerfilPrueba(),
          });

        expect(
          resultado.referenciaHospital
            ?.nombre
        ).toBe(
          'Hospital Test'
        );

        expect(
          resultado.referenciaOMS
        ).toBeNull();
      }
    );
  }
);