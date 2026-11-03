// ==================================================
// SEXO UTILIZADO EN LAS TABLAS
// ==================================================

export type SexoPerfilEstimacion =
  | 'femenino'
  | 'masculino';

// ==================================================
// FILAS DE LAS TABLAS
// ==================================================

export interface FilaPesoLongitud {
  sexo: SexoPerfilEstimacion;
  longitudCm: number;
  pesoKg: number;
}

export interface FilaPesoEstatura {
  sexo: SexoPerfilEstimacion;
  estaturaCm: number;
  pesoKg: number;
}

export interface FilaImcEdad {
  sexo: SexoPerfilEstimacion;
  edadMeses: number;
  imc: number;
}

// ==================================================
// TABLAS DE UN PERFIL HOSPITAL
// ==================================================

export interface TablasPerfilHospital {
  pesoLongitud:
    FilaPesoLongitud[];

  pesoEstatura:
    FilaPesoEstatura[];

  imcEdad:
    FilaImcEdad[];
}

// ==================================================
// PERFIL OMS
// ==================================================

export interface PerfilEstimacionOMS {
  id: 'oms-default';
  tipo: 'oms';

  nombre: string;
  descripcion: string;

  fuente: string;
  version: string;

  protegido: true;
}

// ==================================================
// PERFIL HOSPITAL
// ==================================================

export interface PerfilEstimacionHospital {
  id: string;
  tipo: 'hospital';

  nombre: string;
  descripcion: string;

  fuente: string;
  version: string;

  fechaImportacion: string;

  protegido: false;

  tablas:
    TablasPerfilHospital;
}

// ==================================================
// PERFIL GENERAL
// ==================================================

export type PerfilEstimacion =
  | PerfilEstimacionOMS
  | PerfilEstimacionHospital;

// ==================================================
// PERFIL OMS PREDETERMINADO
// ==================================================

export const PERFIL_OMS_PREDETERMINADO:
  PerfilEstimacionOMS = {

    id:
      'oms-default',

    tipo:
      'oms',

    nombre:
      'OMS / WHO',

    descripcion:
      'Referencias OMS utilizadas actualmente por la aplicación para estimar el peso pediátrico.',

    fuente:
      'Organización Mundial de la Salud',

    version:
      'OMS 2006 + OMS 2007',

    protegido:
      true,
  };

// ==================================================
// DATOS PARA CREAR PERFIL HOSPITAL
// ==================================================

export interface DatosNuevoPerfilHospital {
  id: string;

  nombre: string;
  descripcion?: string;

  fuente: string;
  version: string;

  fechaImportacion: string;

  tablas:
    TablasPerfilHospital;
}

// ==================================================
// RESULTADO DE VALIDACIÓN
// ==================================================

export interface ResultadoValidacionPerfil {
  valido: boolean;
  errores: string[];
}

// ==================================================
// RESULTADO DE CREACIÓN
// ==================================================

export type ResultadoCrearPerfilHospital =
  | {
      valido: true;
      perfil:
        PerfilEstimacionHospital;
      errores: [];
    }
  | {
      valido: false;
      perfil: null;
      errores: string[];
    };

// ==================================================
// VALIDAR SEXO
// ==================================================

function sexoValido(
  sexo: unknown
): sexo is SexoPerfilEstimacion {

  return (
    sexo === 'femenino' ||
    sexo === 'masculino'
  );
}

// ==================================================
// VALIDAR NÚMERO POSITIVO
// ==================================================

function numeroPositivo(
  valor: unknown
): valor is number {

  return (
    typeof valor === 'number' &&
    Number.isFinite(
      valor
    ) &&
    valor > 0
  );
}

// ==================================================
// VALIDAR PESO / LONGITUD
// ==================================================

function validarPesoLongitud(
  filas: FilaPesoLongitud[],
  errores: string[]
): void {

  if (
    filas.length === 0
  ) {

    errores.push(
      'La tabla peso_longitud está vacía.'
    );

    return;
  }

  const claves =
    new Set<string>();

  filas.forEach(
    (
      fila,
      indice
    ) => {

      const numeroFila =
        indice + 1;

      if (
        !sexoValido(
          fila.sexo
        )
      ) {

        errores.push(
          `peso_longitud fila ${numeroFila}: sexo inválido.`
        );
      }

      if (
        !numeroPositivo(
          fila.longitudCm
        )
      ) {

        errores.push(
          `peso_longitud fila ${numeroFila}: longitud_cm debe ser mayor que 0.`
        );
      }

      if (
        !numeroPositivo(
          fila.pesoKg
        )
      ) {

        errores.push(
          `peso_longitud fila ${numeroFila}: peso_kg debe ser mayor que 0.`
        );
      }

      // ------------------------------------------
      // DUPLICADOS
      // ------------------------------------------

      if (
        sexoValido(
          fila.sexo
        ) &&
        numeroPositivo(
          fila.longitudCm
        )
      ) {

        const clave =
          `${fila.sexo}|${fila.longitudCm}`;

        if (
          claves.has(
            clave
          )
        ) {

          errores.push(
            `peso_longitud: existe una referencia duplicada para ${fila.sexo} y ${fila.longitudCm} cm.`
          );

        } else {

          claves.add(
            clave
          );
        }
      }
    }
  );
}

// ==================================================
// VALIDAR PESO / ESTATURA
// ==================================================

function validarPesoEstatura(
  filas: FilaPesoEstatura[],
  errores: string[]
): void {

  if (
    filas.length === 0
  ) {

    errores.push(
      'La tabla peso_estatura está vacía.'
    );

    return;
  }

  const claves =
    new Set<string>();

  filas.forEach(
    (
      fila,
      indice
    ) => {

      const numeroFila =
        indice + 1;

      if (
        !sexoValido(
          fila.sexo
        )
      ) {

        errores.push(
          `peso_estatura fila ${numeroFila}: sexo inválido.`
        );
      }

      if (
        !numeroPositivo(
          fila.estaturaCm
        )
      ) {

        errores.push(
          `peso_estatura fila ${numeroFila}: estatura_cm debe ser mayor que 0.`
        );
      }

      if (
        !numeroPositivo(
          fila.pesoKg
        )
      ) {

        errores.push(
          `peso_estatura fila ${numeroFila}: peso_kg debe ser mayor que 0.`
        );
      }

      // ------------------------------------------
      // DUPLICADOS
      // ------------------------------------------

      if (
        sexoValido(
          fila.sexo
        ) &&
        numeroPositivo(
          fila.estaturaCm
        )
      ) {

        const clave =
          `${fila.sexo}|${fila.estaturaCm}`;

        if (
          claves.has(
            clave
          )
        ) {

          errores.push(
            `peso_estatura: existe una referencia duplicada para ${fila.sexo} y ${fila.estaturaCm} cm.`
          );

        } else {

          claves.add(
            clave
          );
        }
      }
    }
  );
}

// ==================================================
// VALIDAR IMC / EDAD
// ==================================================

function validarImcEdad(
  filas: FilaImcEdad[],
  errores: string[]
): void {

  if (
    filas.length === 0
  ) {

    errores.push(
      'La tabla imc_edad está vacía.'
    );

    return;
  }

  const claves =
    new Set<string>();

  filas.forEach(
    (
      fila,
      indice
    ) => {

      const numeroFila =
        indice + 1;

      if (
        !sexoValido(
          fila.sexo
        )
      ) {

        errores.push(
          `imc_edad fila ${numeroFila}: sexo inválido.`
        );
      }

      if (
        typeof fila.edadMeses !==
          'number' ||
        !Number.isFinite(
          fila.edadMeses
        ) ||
        !Number.isInteger(
          fila.edadMeses
        ) ||
        fila.edadMeses < 0
      ) {

        errores.push(
          `imc_edad fila ${numeroFila}: edad_meses debe ser un número entero igual o mayor que 0.`
        );
      }

      if (
        !numeroPositivo(
          fila.imc
        )
      ) {

        errores.push(
          `imc_edad fila ${numeroFila}: imc debe ser mayor que 0.`
        );
      }

      // ------------------------------------------
      // DUPLICADOS
      // ------------------------------------------

      if (
        sexoValido(
          fila.sexo
        ) &&
        Number.isInteger(
          fila.edadMeses
        ) &&
        fila.edadMeses >= 0
      ) {

        const clave =
          `${fila.sexo}|${fila.edadMeses}`;

        if (
          claves.has(
            clave
          )
        ) {

          errores.push(
            `imc_edad: existe una referencia duplicada para ${fila.sexo} y ${fila.edadMeses} meses.`
          );

        } else {

          claves.add(
            clave
          );
        }
      }
    }
  );
}

// ==================================================
// VALIDAR TABLAS
// ==================================================

export function validarTablasPerfilHospital(
  tablas: TablasPerfilHospital
): ResultadoValidacionPerfil {

  const errores:
    string[] = [];

  validarPesoLongitud(
    tablas.pesoLongitud,
    errores
  );

  validarPesoEstatura(
    tablas.pesoEstatura,
    errores
  );

  validarImcEdad(
    tablas.imcEdad,
    errores
  );

  return {
    valido:
      errores.length === 0,

    errores,
  };
}

// ==================================================
// CREAR PERFIL HOSPITAL
// ==================================================

export function crearPerfilHospital(
  datos:
    DatosNuevoPerfilHospital
): ResultadoCrearPerfilHospital {

  const errores:
    string[] = [];

  // ------------------------------------------------
  // METADATOS
  // ------------------------------------------------

  if (
    datos.id.trim() === ''
  ) {

    errores.push(
      'El perfil debe tener un identificador.'
    );
  }

  if (
    datos.nombre.trim() === ''
  ) {

    errores.push(
      'El perfil debe tener un nombre.'
    );
  }

  if (
    datos.fuente.trim() === ''
  ) {

    errores.push(
      'El perfil debe indicar su fuente.'
    );
  }

  if (
    datos.version.trim() === ''
  ) {

    errores.push(
      'El perfil debe indicar una versión.'
    );
  }

  if (
    datos.fechaImportacion.trim() === ''
  ) {

    errores.push(
      'El perfil debe registrar una fecha de importación.'
    );
  }

  // ------------------------------------------------
  // TABLAS
  // ------------------------------------------------

  const validacionTablas =
    validarTablasPerfilHospital(
      datos.tablas
    );

  errores.push(
    ...validacionTablas.errores
  );

  // ------------------------------------------------
  // ERROR
  // ------------------------------------------------

  if (
    errores.length > 0
  ) {

    return {
      valido:
        false,

      perfil:
        null,

      errores,
    };
  }

  // ------------------------------------------------
  // PERFIL VÁLIDO
  // ------------------------------------------------

  const perfil:
    PerfilEstimacionHospital = {

      id:
        datos.id.trim(),

      tipo:
        'hospital',

      nombre:
        datos.nombre.trim(),

      descripcion:
        datos.descripcion?.trim() ??
        '',

      fuente:
        datos.fuente.trim(),

      version:
        datos.version.trim(),

      fechaImportacion:
        datos.fechaImportacion,

      protegido:
        false,

      tablas:
        datos.tablas,
  };

  return {
    valido:
      true,

    perfil,

    errores:
      [],
  };
}