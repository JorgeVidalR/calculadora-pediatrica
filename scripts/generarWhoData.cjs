const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// --------------------------------------------------
// RUTAS
// --------------------------------------------------

const ROOT = path.resolve(
  __dirname,
  '..'
);

const SOURCE_DIR = path.join(
  __dirname,
  'who-source'
);

const OUTPUT_FILE = path.join(
  ROOT,
  'src',
  'domain',
  'patient',
  'whoReferenceData.ts'
);

// --------------------------------------------------
// ARCHIVOS OMS
// --------------------------------------------------

const ARCHIVOS = {
  pesoLongitudFemenino:
    'wfl-girls.xlsx',

  pesoLongitudMasculino:
    'wfl-boys.xlsx',

  pesoEstaturaFemenino:
    'wfh-girls.xlsx',

  pesoEstaturaMasculino:
    'wfh-boys.xlsx',

  imcEdadFemenino:
    'bmi-girls.xlsx',

  imcEdadMasculino:
    'bmi-boys.xlsx',
};

// --------------------------------------------------
// CONVERTIR VALOR A NÚMERO
// --------------------------------------------------

function convertirNumero(valor) {
  if (
    valor === null ||
    valor === undefined ||
    valor === ''
  ) {
    return null;
  }

  if (
    typeof valor === 'number'
  ) {
    return Number.isFinite(valor)
      ? valor
      : null;
  }

  const numero = Number(
    String(valor)
      .trim()
      .replace(',', '.')
  );

  return Number.isFinite(numero)
    ? numero
    : null;
}

// --------------------------------------------------
// NORMALIZAR ENCABEZADO
// --------------------------------------------------

function normalizarTexto(valor) {
  return String(valor ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[-_/]/g, '');
}

// --------------------------------------------------
// LEER PRIMERA HOJA DEL EXCEL
// --------------------------------------------------

function leerExcel(nombreArchivo) {
  const ruta = path.join(
    SOURCE_DIR,
    nombreArchivo
  );

  if (!fs.existsSync(ruta)) {
    throw new Error(
      `No se encontró el archivo: ${ruta}`
    );
  }

  const workbook =
    XLSX.readFile(ruta);

  const primeraHoja =
    workbook.SheetNames[0];

  const worksheet =
    workbook.Sheets[
      primeraHoja
    ];

  return XLSX.utils.sheet_to_json(
    worksheet,
    {
      header: 1,
      raw: true,
      defval: null,
    }
  );
}

// --------------------------------------------------
// BUSCAR FILA DE ENCABEZADOS
// --------------------------------------------------

function encontrarEncabezados(
  filas,
  nombresVariable
) {
  const limite =
    Math.min(
      filas.length,
      50
    );

  for (
    let filaIndex = 0;
    filaIndex < limite;
    filaIndex++
  ) {
    const fila =
      filas[filaIndex];

    const normalizados =
      fila.map(
        normalizarTexto
      );

    const indiceVariable =
      normalizados.findIndex(
        (encabezado) =>
          nombresVariable.includes(
            encabezado
          )
      );

    // Preferimos M porque en las tablas
    // LMS corresponde a la mediana.
    let indiceMediana =
      normalizados.findIndex(
        (encabezado) =>
          encabezado === 'm'
      );

    // Respaldo por si el archivo utiliza
    // SD0 o Median como encabezado.
    if (indiceMediana === -1) {
      indiceMediana =
        normalizados.findIndex(
          (encabezado) =>
            encabezado === 'sd0' ||
            encabezado === 'median' ||
            encabezado === 'mediana'
        );
    }

    if (
      indiceVariable !== -1 &&
      indiceMediana !== -1
    ) {
      return {
        filaIndex,
        indiceVariable,
        indiceMediana,
      };
    }
  }

  throw new Error(
    'No fue posible encontrar los encabezados esperados en la tabla OMS.'
  );
}

// --------------------------------------------------
// EXTRAER PESO / LONGITUD O ESTATURA
// --------------------------------------------------

function extraerPesoPorMedida(
  nombreArchivo,
  sexo,
  tipo
) {
  const filas =
    leerExcel(
      nombreArchivo
    );

  const nombresVariable =
    tipo === 'longitud'
      ? [
          'length',
          'lengthcm',
          'longitud',
          'longitudcm',
        ]
      : [
          'height',
          'heightcm',
          'estatura',
          'estaturacm',
        ];

  const {
    filaIndex,
    indiceVariable,
    indiceMediana,
  } =
    encontrarEncabezados(
      filas,
      nombresVariable
    );

  const resultado = [];

  for (
    let i = filaIndex + 1;
    i < filas.length;
    i++
  ) {
    const fila =
      filas[i];

    const medida =
      convertirNumero(
        fila[indiceVariable]
      );

    const mediana =
      convertirNumero(
        fila[indiceMediana]
      );

    if (
      medida === null ||
      mediana === null
    ) {
      continue;
    }

    if (
      tipo === 'longitud'
    ) {
      resultado.push({
        longitudCm:
          medida,

        sexo,

        pesoMedianaKg:
          mediana,
      });
    } else {
      resultado.push({
        estaturaCm:
          medida,

        sexo,

        pesoMedianaKg:
          mediana,
      });
    }
  }

  return resultado;
}

// --------------------------------------------------
// EXTRAER IMC / EDAD
// --------------------------------------------------

function extraerImcEdad(
  nombreArchivo,
  sexo
) {
  const filas =
    leerExcel(
      nombreArchivo
    );

  const {
    filaIndex,
    indiceVariable,
    indiceMediana,
  } =
    encontrarEncabezados(
      filas,
      [
        'month',
        'months',
        'mes',
        'meses',
      ]
    );

  const resultado = [];

  for (
    let i = filaIndex + 1;
    i < filas.length;
    i++
  ) {
    const fila =
      filas[i];

    const edadMeses =
      convertirNumero(
        fila[indiceVariable]
      );

    const imcMediana =
      convertirNumero(
        fila[indiceMediana]
      );

    if (
      edadMeses === null ||
      imcMediana === null
    ) {
      continue;
    }

    // Nuestra aplicación utiliza
    // OMS 2007 desde 61 meses.
    //
    // El límite pediátrico definido
    // para el proyecto es 215 meses:
    // 17 años y 11 meses.

    if (
      edadMeses < 61 ||
      edadMeses > 215
    ) {
      continue;
    }

    resultado.push({
      edadMeses:
        Math.trunc(
          edadMeses
        ),

      sexo,

      imcMediana,
    });
  }

  return resultado;
}

// --------------------------------------------------
// EXTRAER TODAS LAS TABLAS
// --------------------------------------------------

const pesoLongitud = [
  ...extraerPesoPorMedida(
    ARCHIVOS.pesoLongitudFemenino,
    'femenino',
    'longitud'
  ),

  ...extraerPesoPorMedida(
    ARCHIVOS.pesoLongitudMasculino,
    'masculino',
    'longitud'
  ),
];

const pesoEstatura = [
  ...extraerPesoPorMedida(
    ARCHIVOS.pesoEstaturaFemenino,
    'femenino',
    'estatura'
  ),

  ...extraerPesoPorMedida(
    ARCHIVOS.pesoEstaturaMasculino,
    'masculino',
    'estatura'
  ),
];

const imcEdad = [
  ...extraerImcEdad(
    ARCHIVOS.imcEdadFemenino,
    'femenino'
  ),

  ...extraerImcEdad(
    ARCHIVOS.imcEdadMasculino,
    'masculino'
  ),
];

// --------------------------------------------------
// VALIDACIONES BÁSICAS
// --------------------------------------------------

if (
  pesoLongitud.length === 0
) {
  throw new Error(
    'La tabla peso/longitud quedó vacía.'
  );
}

if (
  pesoEstatura.length === 0
) {
  throw new Error(
    'La tabla peso/estatura quedó vacía.'
  );
}

if (
  imcEdad.length === 0
) {
  throw new Error(
    'La tabla IMC/edad quedó vacía.'
  );
}

// Debemos tener todos los meses
// desde 61 hasta 215 para ambos sexos.
//
// 215 - 61 + 1 = 155 meses
// 155 × 2 sexos = 310 registros.

if (
  imcEdad.length !== 310
) {
  throw new Error(
    `Se esperaban 310 registros de IMC/edad y se encontraron ${imcEdad.length}.`
  );
}

// --------------------------------------------------
// GENERAR TYPESCRIPT
// --------------------------------------------------

const contenido = `
// ==================================================
// ARCHIVO GENERADO AUTOMÁTICAMENTE
// ==================================================
//
// Fuente:
// World Health Organization
//
// WHO Child Growth Standards 2006
// WHO Growth Reference 2007
//
// NO EDITAR MANUALMENTE.
// Ejecutar:
// node scripts/generarWhoData.cjs
//
// ==================================================

import type {
  SexoPaciente,
} from './estimatedWeight';

export interface WhoPesoLongitud {
  longitudCm: number;
  sexo: SexoPaciente;
  pesoMedianaKg: number;
}

export interface WhoPesoEstatura {
  estaturaCm: number;
  sexo: SexoPaciente;
  pesoMedianaKg: number;
}

export interface WhoImcEdad {
  edadMeses: number;
  sexo: SexoPaciente;
  imcMediana: number;
}

export const WHO_PESO_LONGITUD:
  WhoPesoLongitud[] =
${JSON.stringify(
  pesoLongitud,
  null,
  2
)};

export const WHO_PESO_ESTATURA:
  WhoPesoEstatura[] =
${JSON.stringify(
  pesoEstatura,
  null,
  2
)};

export const WHO_IMC_EDAD:
  WhoImcEdad[] =
${JSON.stringify(
  imcEdad,
  null,
  2
)};
`;

fs.writeFileSync(
  OUTPUT_FILE,
  contenido.trimStart(),
  'utf8'
);

// --------------------------------------------------
// RESULTADO
// --------------------------------------------------

console.log('');
console.log(
  'Datos OMS generados correctamente.'
);

console.log(
  `Peso/longitud: ${pesoLongitud.length} registros`
);

console.log(
  `Peso/estatura: ${pesoEstatura.length} registros`
);

console.log(
  `IMC/edad: ${imcEdad.length} registros`
);

console.log('');
console.log(
  `Archivo generado:`
);

console.log(
  OUTPUT_FILE
);