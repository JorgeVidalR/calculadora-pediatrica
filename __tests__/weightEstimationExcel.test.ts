import {
  describe,
  expect,
  test,
} from '@jest/globals';

import * as XLSX from 'xlsx';

import {
  leerPerfilDesdeExcel,
} from '../src/domain/patient/weightEstimationExcel';

// ==================================================
// CREAR EXCEL DE PRUEBA
// ==================================================

function crearExcelValido():
  Uint8Array {

  const workbook =
    XLSX.utils.book_new();

  // ==================================================
  // PESO / LONGITUD
  // ==================================================

  const pesoLongitud =
    XLSX.utils.json_to_sheet([
      {
        sexo: 'F',
        longitud_cm: 50,
        peso_kg: 3.4,
      },

      {
        sexo: 'M',
        longitud_cm: 50,
        peso_kg: 3.5,
      },
    ]);

  XLSX.utils.book_append_sheet(
    workbook,
    pesoLongitud,
    'peso_longitud'
  );

  // ==================================================
  // PESO / ESTATURA
  // ==================================================

  const pesoEstatura =
    XLSX.utils.json_to_sheet([
      {
        sexo: 'Femenino',
        estatura_cm: 90,
        peso_kg: 12,
      },

      {
        sexo: 'Masculino',
        estatura_cm: 90,
        peso_kg: 12.5,
      },
    ]);

  XLSX.utils.book_append_sheet(
    workbook,
    pesoEstatura,
    'peso_estatura'
  );

  // ==================================================
  // IMC / EDAD
  // ==================================================

  const imcEdad =
    XLSX.utils.json_to_sheet([
      {
        sexo: 'F',
        edad_meses: 61,
        imc: 15.4,
      },

      {
        sexo: 'M',
        edad_meses: 61,
        imc: 15.6,
      },
    ]);

  XLSX.utils.book_append_sheet(
    workbook,
    imcEdad,
    'imc_edad'
  );

  return XLSX.write(
    workbook,
    {
      type:
        'buffer',

      bookType:
        'xlsx',
    }
  );
}

// ==================================================
// TESTS
// ==================================================

describe(
  'Lectura de perfil hospital desde Excel',
  () => {

    test(
      'lee correctamente un Excel válido',
      () => {

        const excel =
          crearExcelValido();

        const resultado =
          leerPerfilDesdeExcel(
            excel
          );

        expect(
          resultado.valido
        ).toBe(
          true
        );

        if (
          resultado.valido
        ) {

          expect(
            resultado.tablas
              .pesoLongitud
          ).toHaveLength(
            2
          );

          expect(
            resultado.tablas
              .pesoEstatura
          ).toHaveLength(
            2
          );

          expect(
            resultado.tablas
              .imcEdad
          ).toHaveLength(
            2
          );
        }
      }
    );

    test(
      'convierte F y M correctamente',
      () => {

        const resultado =
          leerPerfilDesdeExcel(
            crearExcelValido()
          );

        expect(
          resultado.valido
        ).toBe(
          true
        );

        if (
          resultado.valido
        ) {

          expect(
            resultado.tablas
              .pesoLongitud[0]
              .sexo
          ).toBe(
            'femenino'
          );

          expect(
            resultado.tablas
              .pesoLongitud[1]
              .sexo
          ).toBe(
            'masculino'
          );
        }
      }
    );

    test(
      'acepta nombres de hojas con espacios y mayúsculas',
      () => {

        const workbook =
          XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
          workbook,
          XLSX.utils.json_to_sheet([
            {
              sexo: 'F',
              longitud_cm: 50,
              peso_kg: 3.4,
            },
          ]),
          'PESO LONGITUD'
        );

        XLSX.utils.book_append_sheet(
          workbook,
          XLSX.utils.json_to_sheet([
            {
              sexo: 'F',
              estatura_cm: 90,
              peso_kg: 12,
            },
          ]),
          'PESO ESTATURA'
        );

        XLSX.utils.book_append_sheet(
          workbook,
          XLSX.utils.json_to_sheet([
            {
              sexo: 'F',
              edad_meses: 61,
              imc: 15.4,
            },
          ]),
          'IMC EDAD'
        );

        const excel =
          XLSX.write(
            workbook,
            {
              type:
                'buffer',

              bookType:
                'xlsx',
            }
          );

        const resultado =
          leerPerfilDesdeExcel(
            excel
          );

        expect(
          resultado.valido
        ).toBe(
          true
        );
      }
    );

    test(
      'rechaza un Excel sin una hoja requerida',
      () => {

        const workbook =
          XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
          workbook,
          XLSX.utils.json_to_sheet([
            {
              sexo: 'F',
              longitud_cm: 50,
              peso_kg: 3.4,
            },
          ]),
          'peso_longitud'
        );

        const excel =
          XLSX.write(
            workbook,
            {
              type:
                'buffer',

              bookType:
                'xlsx',
            }
          );

        const resultado =
          leerPerfilDesdeExcel(
            excel
          );

        expect(
          resultado.valido
        ).toBe(
          false
        );

        if (
          !resultado.valido
        ) {

          expect(
            resultado.errores
          ).toContain(
            'Falta la hoja peso_estatura.'
          );

          expect(
            resultado.errores
          ).toContain(
            'Falta la hoja imc_edad.'
          );
        }
      }
    );

    test(
      'rechaza un sexo desconocido',
      () => {

        const workbook =
          XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
          workbook,
          XLSX.utils.json_to_sheet([
            {
              sexo: 'Otro',
              longitud_cm: 50,
              peso_kg: 3.4,
            },
          ]),
          'peso_longitud'
        );

        XLSX.utils.book_append_sheet(
          workbook,
          XLSX.utils.json_to_sheet([
            {
              sexo: 'F',
              estatura_cm: 90,
              peso_kg: 12,
            },
          ]),
          'peso_estatura'
        );

        XLSX.utils.book_append_sheet(
          workbook,
          XLSX.utils.json_to_sheet([
            {
              sexo: 'F',
              edad_meses: 61,
              imc: 15.4,
            },
          ]),
          'imc_edad'
        );

        const excel =
          XLSX.write(
            workbook,
            {
              type:
                'buffer',

              bookType:
                'xlsx',
            }
          );

        const resultado =
          leerPerfilDesdeExcel(
            excel
          );

        expect(
          resultado.valido
        ).toBe(
          false
        );

        if (
          !resultado.valido
        ) {

          expect(
            resultado.errores.some(
              (
                error
              ) =>
                error.includes(
                  'sexo inválido'
                )
            )
          ).toBe(
            true
          );
        }
      }
    );

    test(
      'rechaza referencias duplicadas',
      () => {

        const workbook =
          XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
          workbook,
          XLSX.utils.json_to_sheet([
            {
              sexo: 'F',
              longitud_cm: 50,
              peso_kg: 3.4,
            },

            {
              sexo: 'F',
              longitud_cm: 50,
              peso_kg: 3.5,
            },
          ]),
          'peso_longitud'
        );

        XLSX.utils.book_append_sheet(
          workbook,
          XLSX.utils.json_to_sheet([
            {
              sexo: 'F',
              estatura_cm: 90,
              peso_kg: 12,
            },
          ]),
          'peso_estatura'
        );

        XLSX.utils.book_append_sheet(
          workbook,
          XLSX.utils.json_to_sheet([
            {
              sexo: 'F',
              edad_meses: 61,
              imc: 15.4,
            },
          ]),
          'imc_edad'
        );

        const excel =
          XLSX.write(
            workbook,
            {
              type:
                'buffer',

              bookType:
                'xlsx',
            }
          );

        const resultado =
          leerPerfilDesdeExcel(
            excel
          );

        expect(
          resultado.valido
        ).toBe(
          false
        );

        if (
          !resultado.valido
        ) {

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
      }
    );

    test(
      'rechaza un archivo que no es Excel',
      () => {

        const datos =
          new Uint8Array([
            1,
            2,
            3,
            4,
            5,
          ]);

        const resultado =
          leerPerfilDesdeExcel(
            datos
          );

        expect(
          resultado.valido
        ).toBe(
          false
        );
      }
    );
  }
);