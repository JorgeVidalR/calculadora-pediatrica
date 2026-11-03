import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  deserializarPerfilHospital,
  serializarPerfilHospital,
} from '../src/data/weightEstimation/weightEstimationProfileRepository';

import {
  crearPerfilHospital,
} from '../src/domain/patient/weightEstimationProfile';

// ==================================================
// CREAR PERFIL DE PRUEBA
// ==================================================

function crearPerfilPrueba() {

  const resultado =
    crearPerfilHospital({

      id:
        'hospital-prueba',

      nombre:
        'Hospital de prueba',

      descripcion:
        'Perfil para tests',

      fuente:
        'Hospital',

      version:
        '2026',

      fechaImportacion:
        '2026-11-01T12:00:00.000Z',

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
      'No fue posible crear el perfil de prueba.'
    );
  }

  return resultado.perfil;
}

// ==================================================
// TESTS
// ==================================================

describe(
  'Persistencia de perfil de estimación',
  () => {

    test(
      'serializa y recupera un perfil hospital válido',
      () => {

        const perfil =
          crearPerfilPrueba();

        const serializado =
          serializarPerfilHospital(
            perfil
          );

        const recuperado =
          deserializarPerfilHospital(
            serializado
          );

        expect(
          recuperado
        ).not.toBeNull();

        expect(
          recuperado?.id
        ).toBe(
          'hospital-prueba'
        );

        expect(
          recuperado?.nombre
        ).toBe(
          'Hospital de prueba'
        );

        expect(
          recuperado?.tablas
            .pesoLongitud
        ).toHaveLength(
          2
        );

        expect(
          recuperado?.tablas
            .pesoEstatura
        ).toHaveLength(
          2
        );

        expect(
          recuperado?.tablas
            .imcEdad
        ).toHaveLength(
          2
        );
      }
    );

    test(
      'rechaza JSON inválido',
      () => {

        expect(
          deserializarPerfilHospital(
            'esto no es json'
          )
        ).toBeNull();
      }
    );

    test(
      'rechaza valor vacío',
      () => {

        expect(
          deserializarPerfilHospital(
            ''
          )
        ).toBeNull();
      }
    );

    test(
      'rechaza un objeto que no es perfil hospital',
      () => {

        const resultado =
          deserializarPerfilHospital(
            JSON.stringify({
              tipo:
                'oms',

              nombre:
                'OMS',
            })
          );

        expect(
          resultado
        ).toBeNull();
      }
    );

    test(
      'rechaza un perfil hospital con tablas inválidas',
      () => {

        const resultado =
          deserializarPerfilHospital(
            JSON.stringify({

              tipo:
                'hospital',

              id:
                'hospital',

              nombre:
                'Hospital',

              fuente:
                'Hospital',

              version:
                '1',

              fechaImportacion:
                '2026-11-01',

              tablas: {
                pesoLongitud:
                  [],

                pesoEstatura:
                  [],

                imcEdad:
                  [],
              },
            })
          );

        expect(
          resultado
        ).toBeNull();
      }
    );
  }
);