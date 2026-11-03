import * as XLSX from 'xlsx';

import {
  validarTablasPerfilHospital,
} from './weightEstimationProfile';

import type {
  FilaImcEdad,
  FilaPesoEstatura,
  FilaPesoLongitud,
  SexoPerfilEstimacion,
  TablasPerfilHospital,
} from './weightEstimationProfile';

// ==================================================
// RESULTADO
// ==================================================

export type ResultadoLecturaExcel =
  | {
      valido: true;
      tablas: TablasPerfilHospital;
      errores: [];
    }
  | {
      valido: false;
      tablas: null;
      errores: string[];
    };

// ==================================================
// TIPOS INTERNOS
// ==================================================

type FilaExcel =
  Record<string, unknown>;

// ==================================================
// NORMALIZAR TEXTO
// ==================================================

function normalizarTexto(
  valor: string
): string {

  return valor
    .normalize('NFD')
    .replace(
      /[\u0300-\u036f]/g,
      ''
    )
    .trim()
    .toLowerCase();
}

// ==================================================
// NORMALIZAR NOMBRE DE HOJA / COLUMNA
// ==================================================

function normalizarIdentificador(
  valor: string
): string {

  return normalizarTexto(
    valor
  )
    .replace(
      /[\s-]+/g,
      '_'
    );
}

// ==================================================
// CONVERTIR NÚMERO
// ==================================================

function convertirNumero(
  valor: unknown
): number | null {

  if (
    typeof valor ===
    'number'
  ) {

    if (
      Number.isFinite(
        valor
      )
    ) {
      return valor;
    }

    return null;
  }

  if (
    typeof valor !==
    'string'
  ) {
    return null;
  }

  const texto =
    valor
      .trim()
      .replace(
        ',',
        '.'
      );

  if (
    texto === ''
  ) {
    return null;
  }

  const numero =
    Number(
      texto
    );

  if (
    !Number.isFinite(
      numero
    )
  ) {
    return null;
  }

  return numero;
}

// ==================================================
// CONVERTIR SEXO
// ==================================================

function convertirSexo(
  valor: unknown
): SexoPerfilEstimacion | null {

  if (
    typeof valor !==
    'string'
  ) {
    return null;
  }

  const sexo =
    normalizarTexto(
      valor
    );

  if (
    sexo === 'f' ||
    sexo === 'femenino' ||
    sexo === 'female'
  ) {
    return 'femenino';
  }

  if (
    sexo === 'm' ||
    sexo === 'masculino' ||
    sexo === 'male'
  ) {
    return 'masculino';
  }

  return null;
}

// ==================================================
// NORMALIZAR FILA
// ==================================================

function normalizarFila(
  fila: FilaExcel
): FilaExcel {

  const resultado:
    FilaExcel = {};

  for (
    const [
      clave,
      valor,
    ]
    of Object.entries(
      fila
    )
  ) {

    resultado[
      normalizarIdentificador(
        clave
      )
    ] =
      valor;
  }

  return resultado;
}

// ==================================================
// BUSCAR HOJA
// ==================================================

function buscarHoja(
  workbook:
    XLSX.WorkBook,
  nombreEsperado:
    string
): XLSX.WorkSheet | null {

  const esperado =
    normalizarIdentificador(
      nombreEsperado
    );

  const nombreReal =
    workbook.SheetNames.find(
      (
        nombre
      ) =>
        normalizarIdentificador(
          nombre
        ) ===
        esperado
    );

  if (
    nombreReal ===
    undefined
  ) {
    return null;
  }

  return (
    workbook.Sheets[
      nombreReal
    ] ??
    null
  );
}

// ==================================================
// LEER FILAS
// ==================================================

function leerFilas(
  hoja: XLSX.WorkSheet
): FilaExcel[] {

  const filas =
    XLSX.utils.sheet_to_json<
      FilaExcel
    >(
      hoja,
      {
        defval:
          null,
        raw:
          true,
      }
    );

  return filas.map(
    normalizarFila
  );
}

// ==================================================
// PESO / LONGITUD
// ==================================================

function leerPesoLongitud(
  hoja: XLSX.WorkSheet,
  errores: string[]
): FilaPesoLongitud[] {

  const filas =
    leerFilas(
      hoja
    );

  const resultado:
    FilaPesoLongitud[] = [];

  filas.forEach(
    (
      fila,
      indice
    ) => {

      const numeroFila =
        indice + 2;

      const sexo =
        convertirSexo(
          fila.sexo
        );

      const longitudCm =
        convertirNumero(
          fila.longitud_cm
        );

      const pesoKg =
        convertirNumero(
          fila.peso_kg
        );

      if (
        sexo === null
      ) {

        errores.push(
          `peso_longitud fila ${numeroFila}: sexo inválido.`
        );

        return;
      }

      if (
        longitudCm ===
        null
      ) {

        errores.push(
          `peso_longitud fila ${numeroFila}: longitud_cm inválida.`
        );

        return;
      }

      if (
        pesoKg === null
      ) {

        errores.push(
          `peso_longitud fila ${numeroFila}: peso_kg inválido.`
        );

        return;
      }

      resultado.push({
        sexo,
        longitudCm,
        pesoKg,
      });
    }
  );

  return resultado;
}

// ==================================================
// PESO / ESTATURA
// ==================================================

function leerPesoEstatura(
  hoja: XLSX.WorkSheet,
  errores: string[]
): FilaPesoEstatura[] {

  const filas =
    leerFilas(
      hoja
    );

  const resultado:
    FilaPesoEstatura[] = [];

  filas.forEach(
    (
      fila,
      indice
    ) => {

      const numeroFila =
        indice + 2;

      const sexo =
        convertirSexo(
          fila.sexo
        );

      const estaturaCm =
        convertirNumero(
          fila.estatura_cm
        );

      const pesoKg =
        convertirNumero(
          fila.peso_kg
        );

      if (
        sexo === null
      ) {

        errores.push(
          `peso_estatura fila ${numeroFila}: sexo inválido.`
        );

        return;
      }

      if (
        estaturaCm ===
        null
      ) {

        errores.push(
          `peso_estatura fila ${numeroFila}: estatura_cm inválida.`
        );

        return;
      }

      if (
        pesoKg === null
      ) {

        errores.push(
          `peso_estatura fila ${numeroFila}: peso_kg inválido.`
        );

        return;
      }

      resultado.push({
        sexo,
        estaturaCm,
        pesoKg,
      });
    }
  );

  return resultado;
}

// ==================================================
// IMC / EDAD
// ==================================================

function leerImcEdad(
  hoja: XLSX.WorkSheet,
  errores: string[]
): FilaImcEdad[] {

  const filas =
    leerFilas(
      hoja
    );

  const resultado:
    FilaImcEdad[] = [];

  filas.forEach(
    (
      fila,
      indice
    ) => {

      const numeroFila =
        indice + 2;

      const sexo =
        convertirSexo(
          fila.sexo
        );

      const edadMeses =
        convertirNumero(
          fila.edad_meses
        );

      const imc =
        convertirNumero(
          fila.imc
        );

      if (
        sexo === null
      ) {

        errores.push(
          `imc_edad fila ${numeroFila}: sexo inválido.`
        );

        return;
      }

      if (
        edadMeses ===
        null
      ) {

        errores.push(
          `imc_edad fila ${numeroFila}: edad_meses inválida.`
        );

        return;
      }

      if (
        imc === null
      ) {

        errores.push(
          `imc_edad fila ${numeroFila}: imc inválido.`
        );

        return;
      }

      resultado.push({
        sexo,
        edadMeses,
        imc,
      });
    }
  );

  return resultado;
}

// ==================================================
// LEER LIBRO EXCEL
// ==================================================

export function leerPerfilDesdeExcel(
  datos:
    | ArrayBuffer
    | Uint8Array
    | {
        base64: string;
      }
): ResultadoLecturaExcel {

  const errores:
    string[] = [];

  let workbook:
    XLSX.WorkBook;

  // ------------------------------------------------
  // ABRIR ARCHIVO
  // ------------------------------------------------

  try {

    // ----------------------------------------------
    // ARCHIVO LEÍDO COMO BASE64
    // ----------------------------------------------

    if (
      typeof datos ===
        'object' &&
      'base64' in datos
    ) {

      workbook =
        XLSX.read(
          datos.base64,
          {
            type:
              'base64',
          }
        );

    } else {

      // --------------------------------------------
      // ARRAYBUFFER / UINT8ARRAY
      //
      // Esta ruta se mantiene para los tests y para
      // posibles usos futuros fuera de Expo.
      // --------------------------------------------

      workbook =
        XLSX.read(
          datos
        );
    }

  } catch {

    return {
      valido:
        false,

      tablas:
        null,

      errores: [
        'No fue posible leer el archivo Excel.',
      ],
    };
  }

  // ------------------------------------------------
  // BUSCAR HOJAS
  // ------------------------------------------------

  const hojaPesoLongitud =
    buscarHoja(
      workbook,
      'peso_longitud'
    );

  const hojaPesoEstatura =
    buscarHoja(
      workbook,
      'peso_estatura'
    );

  const hojaImcEdad =
    buscarHoja(
      workbook,
      'imc_edad'
    );

  // ------------------------------------------------
  // VALIDAR HOJAS REQUERIDAS
  // ------------------------------------------------

  if (
    hojaPesoLongitud ===
    null
  ) {

    errores.push(
      'Falta la hoja peso_longitud.'
    );
  }

  if (
    hojaPesoEstatura ===
    null
  ) {

    errores.push(
      'Falta la hoja peso_estatura.'
    );
  }

  if (
    hojaImcEdad ===
    null
  ) {

    errores.push(
      'Falta la hoja imc_edad.'
    );
  }

  // ------------------------------------------------
  // SI FALTAN HOJAS, NO CONTINUAR
  // ------------------------------------------------

  if (
    errores.length > 0
  ) {

    return {
      valido:
        false,

      tablas:
        null,

      errores,
    };
  }

  // ------------------------------------------------
  // LEER TABLAS
  // ------------------------------------------------

  const tablas:
    TablasPerfilHospital = {

      pesoLongitud:
        leerPesoLongitud(
          hojaPesoLongitud!,
          errores
        ),

      pesoEstatura:
        leerPesoEstatura(
          hojaPesoEstatura!,
          errores
        ),

      imcEdad:
        leerImcEdad(
          hojaImcEdad!,
          errores
        ),
    };

  // ------------------------------------------------
  // ERRORES DE LECTURA
  // ------------------------------------------------

  if (
    errores.length > 0
  ) {

    return {
      valido:
        false,

      tablas:
        null,

      errores,
    };
  }

  // ------------------------------------------------
  // VALIDACIÓN ESTRUCTURAL
  // ------------------------------------------------

  const validacion =
    validarTablasPerfilHospital(
      tablas
    );

  if (
    !validacion.valido
  ) {

    return {
      valido:
        false,

      tablas:
        null,

      errores:
        validacion.errores,
    };
  }

  // ------------------------------------------------
  // CORRECTO
  // ------------------------------------------------

  return {
    valido:
      true,

    tablas,

    errores:
      [],
  };
}