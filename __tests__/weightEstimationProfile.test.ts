import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  crearPerfilHospital,
  PERFIL_OMS_PREDETERMINADO,
  validarTablasPerfilHospital,
} from '../src/domain/patient/weightEstimationProfile';

import type {
  TablasPerfilHospital,
} from '../src/domain/patient/weightEstimationProfile';

// ==================================================
// TABLAS VÁLIDAS DE PRUEBA
// ==================================================

function crearTablasValidas():
  TablasPerfilHospital {

  return {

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
  };
}

// ==================================================
// TESTS
// ==================================================

describe(
  'Perfiles de estimación de peso',
  () => {

    // ==================================================
    // OMS
    // ==================================================

    test(
      'existe un perfil OMS predeterminado protegido',
      () => {

        expect(
          PERFIL_OMS_PREDETERMINADO.id
        ).toBe(
          'oms-default'
        );

        expect(
          PERFIL_OMS_PREDETERMINADO.tipo
        ).toBe(
          'oms'
        );

        expect(
          PERFIL_OMS_PREDETERMINADO.protegido
        ).toBe(
          true
        );
      }
    );

    test(
      'el perfil OMS identifica sus referencias',
      () => {

        expect(
          PERFIL_OMS_PREDETERMINADO.version
        ).toBe(
          'OMS 2006 + OMS 2007'
        );

        expect(
          PERFIL_OMS_PREDETERMINADO.fuente
        ).toBe(
          'Organización Mundial de la Salud'
        );
      }
    );

    // ==================================================
    // TABLAS VÁLIDAS
    // ==================================================

    test(
      'acepta tablas hospitalarias válidas',
      () => {

        const resultado =
          validarTablasPerfilHospital(
            crearTablasValidas()
          );

        expect(
          resultado.valido
        ).toBe(
          true
        );

        expect(
          resultado.errores
        ).toEqual(
          []
        );
      }
    );

    // ==================================================
    // TABLA VACÍA
    // ==================================================

    test(
      'rechaza peso_longitud vacío',
      () => {

        const tablas =
          crearTablasValidas();

        tablas.pesoLongitud =
          [];

        const resultado =
          validarTablasPerfilHospital(
            tablas
          );

        expect(
          resultado.valido
        ).toBe(
          false
        );

        expect(
          resultado.errores.some(
            (
              error
            ) =>
              error.includes(
                'peso_longitud'
              )
          )
        ).toBe(
          true
        );
      }
    );

    // ==================================================
    // PESOS INVÁLIDOS
    // ==================================================

    test(
      'rechaza pesos iguales a cero',
      () => {

        const tablas =
          crearTablasValidas();

        tablas.pesoLongitud[0].pesoKg =
          0;

        const resultado =
          validarTablasPerfilHospital(
            tablas
          );

        expect(
          resultado.valido
        ).toBe(
          false
        );
      }
    );

    test(
      'rechaza pesos negativos',
      () => {

        const tablas =
          crearTablasValidas();

        tablas.pesoEstatura[0].pesoKg =
          -5;

        const resultado =
          validarTablasPerfilHospital(
            tablas
          );

        expect(
          resultado.valido
        ).toBe(
          false
        );
      }
    );

    // ==================================================
    // EDAD
    // ==================================================

    test(
      'rechaza edad en meses negativa',
      () => {

        const tablas =
          crearTablasValidas();

        tablas.imcEdad[0].edadMeses =
          -1;

        const resultado =
          validarTablasPerfilHospital(
            tablas
          );

        expect(
          resultado.valido
        ).toBe(
          false
        );
      }
    );

    test(
      'rechaza edad en meses decimal',
      () => {

        const tablas =
          crearTablasValidas();

        tablas.imcEdad[0].edadMeses =
          61.5;

        const resultado =
          validarTablasPerfilHospital(
            tablas
          );

        expect(
          resultado.valido
        ).toBe(
          false
        );
      }
    );

    // ==================================================
    // DUPLICADOS
    // ==================================================

    test(
      'rechaza referencias duplicadas en peso_longitud',
      () => {

        const tablas =
          crearTablasValidas();

        tablas.pesoLongitud.push({
          sexo:
            'femenino',

          longitudCm:
            50,

          pesoKg:
            3.6,
        });

        const resultado =
          validarTablasPerfilHospital(
            tablas
          );

        expect(
          resultado.valido
        ).toBe(
          false
        );

        expect(
          resultado.errores.some(
            (
              error
            ) =>
              error.includes(
                'duplicada'
              )
          )
        ).toBe(
          true
        );
      }
    );

    test(
      'rechaza referencias duplicadas en imc_edad',
      () => {

        const tablas =
          crearTablasValidas();

        tablas.imcEdad.push({
          sexo:
            'femenino',

          edadMeses:
            61,

          imc:
            16,
        });

        const resultado =
          validarTablasPerfilHospital(
            tablas
          );

        expect(
          resultado.valido
        ).toBe(
          false
        );
      }
    );

    // ==================================================
    // CREAR PERFIL
    // ==================================================

    test(
      'crea un perfil hospital válido',
      () => {

        const resultado =
          crearPerfilHospital({

            id:
              'hospital-frz-2026',

            nombre:
              'Hospital FRZ',

            descripcion:
              'Perfil institucional de prueba',

            fuente:
              'Hospital',

            version:
              '2026',

            fechaImportacion:
              '2026-11-01T12:00:00.000Z',

            tablas:
              crearTablasValidas(),
          });

        expect(
          resultado.valido
        ).toBe(
          true
        );

        if (
          resultado.valido
        ) {

          expect(
            resultado.perfil.tipo
          ).toBe(
            'hospital'
          );

          expect(
            resultado.perfil.protegido
          ).toBe(
            false
          );

          expect(
            resultado.perfil.nombre
          ).toBe(
            'Hospital FRZ'
          );
        }
      }
    );

    // ==================================================
    // METADATOS
    // ==================================================

    test(
      'rechaza un perfil sin nombre',
      () => {

        const resultado =
          crearPerfilHospital({

            id:
              'hospital-test',

            nombre:
              '',

            fuente:
              'Hospital',

            version:
              '1',

            fechaImportacion:
              '2026-11-01',

            tablas:
              crearTablasValidas(),
          });

        expect(
          resultado.valido
        ).toBe(
          false
        );
      }
    );

    test(
      'rechaza un perfil sin versión',
      () => {

        const resultado =
          crearPerfilHospital({

            id:
              'hospital-test',

            nombre:
              'Hospital',

            fuente:
              'Hospital',

            version:
              '',

            fechaImportacion:
              '2026-11-01',

            tablas:
              crearTablasValidas(),
          });

        expect(
          resultado.valido
        ).toBe(
          false
        );
      }
    );
  }
);