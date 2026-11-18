import Storage
  from 'expo-sqlite/kv-store';

import type {
  PerfilEstimacionHospital,
} from './weightEstimationProfile';


// ==================================================
// TIPOS
// ==================================================

export type FuenteEstimacionActiva =
  | 'oms'
  | 'hospital';


// ==================================================
// CLAVES DE ALMACENAMIENTO
// ==================================================

const CLAVE_FUENTE_ACTIVA =
  'weight-estimation:fuente-activa';

const CLAVE_PERFIL_HOSPITAL =
  'weight-estimation:perfil-hospital';


// ==================================================
// VALIDAR PERFIL GUARDADO
// ==================================================

function esPerfilHospitalValido(
  valor: unknown
): valor is PerfilEstimacionHospital {

  if (
    typeof valor !==
      'object' ||
    valor ===
      null
  ) {

    return false;
  }

  const perfil =
    valor as Partial<
      PerfilEstimacionHospital
    >;

  if (
    perfil.tipo !==
      'hospital'
  ) {

    return false;
  }

  if (
    typeof perfil.id !==
      'string' ||
    typeof perfil.nombre !==
      'string' ||
    typeof perfil.descripcion !==
      'string' ||
    typeof perfil.fuente !==
      'string' ||
    typeof perfil.version !==
      'string' ||
    typeof perfil.fechaImportacion !==
      'string'
  ) {

    return false;
  }

  if (
    !perfil.tablas ||
    !Array.isArray(
      perfil.tablas.pesoLongitud
    ) ||
    !Array.isArray(
      perfil.tablas.pesoEstatura
    ) ||
    !Array.isArray(
      perfil.tablas.imcEdad
    )
  ) {

    return false;
  }

  return true;
}


// ==================================================
// RECUPERAR PERFIL GUARDADO
// ==================================================

function cargarPerfilHospitalGuardado():
  PerfilEstimacionHospital | null {

  try {

    const guardado =
      Storage.getItemSync(
        CLAVE_PERFIL_HOSPITAL
      );

    if (
      !guardado
    ) {

      return null;
    }

    const convertido:
      unknown =
        JSON.parse(
          guardado
        );

    if (
      !esPerfilHospitalValido(
        convertido
      )
    ) {

      Storage.removeItemSync(
        CLAVE_PERFIL_HOSPITAL
      );

      return null;
    }

    return convertido;

  } catch (error) {

    console.error(
      'Error recuperando perfil hospital:',
      error
    );

    return null;
  }
}


// ==================================================
// PERFIL HOSPITAL EN MEMORIA
// ==================================================

let perfilHospitalActivo:
  PerfilEstimacionHospital | null =
    cargarPerfilHospitalGuardado();


// ==================================================
// RECUPERAR FUENTE GUARDADA
// ==================================================

function cargarFuenteGuardada():
  FuenteEstimacionActiva {

  try {

    const guardada =
      Storage.getItemSync(
        CLAVE_FUENTE_ACTIVA
      );

    if (
      guardada ===
        'hospital' &&
      perfilHospitalActivo !==
        null
    ) {

      return 'hospital';
    }

    return 'oms';

  } catch (error) {

    console.error(
      'Error recuperando fuente de estimación:',
      error
    );

    return 'oms';
  }
}


// ==================================================
// FUENTE ACTIVA EN MEMORIA
// ==================================================

let fuenteActiva:
  FuenteEstimacionActiva =
    cargarFuenteGuardada();


// ==================================================
// GUARDAR FUENTE
// ==================================================

function persistirFuenteActiva():
  void {

  try {

    Storage.setItemSync(
      CLAVE_FUENTE_ACTIVA,
      fuenteActiva
    );

  } catch (error) {

    console.error(
      'Error guardando fuente de estimación:',
      error
    );
  }
}


// ==================================================
// GUARDAR PERFIL
// ==================================================

function persistirPerfilHospital():
  void {

  try {

    if (
      perfilHospitalActivo ===
        null
    ) {

      Storage.removeItemSync(
        CLAVE_PERFIL_HOSPITAL
      );

      return;
    }

    Storage.setItemSync(
      CLAVE_PERFIL_HOSPITAL,
      JSON.stringify(
        perfilHospitalActivo
      )
    );

  } catch (error) {

    console.error(
      'Error guardando perfil hospital:',
      error
    );
  }
}


// ==================================================
// OBTENER FUENTE ACTIVA
// ==================================================

export function obtenerFuenteEstimacionActiva():
  FuenteEstimacionActiva {

  return fuenteActiva;
}


// ==================================================
// CAMBIAR FUENTE ACTIVA
// ==================================================

export function establecerFuenteEstimacionActiva(
  fuente:
    FuenteEstimacionActiva
): void {

  if (
    fuente ===
      'hospital' &&
    perfilHospitalActivo ===
      null
  ) {

    return;
  }

  fuenteActiva =
    fuente;

  persistirFuenteActiva();
}


// ==================================================
// GUARDAR PERFIL HOSPITAL
// ==================================================

export function guardarPerfilHospitalActivo(
  perfil:
    PerfilEstimacionHospital
): void {

  perfilHospitalActivo =
    perfil;

  persistirPerfilHospital();
}


// ==================================================
// OBTENER PERFIL HOSPITAL
// ==================================================

export function obtenerPerfilHospitalActivo():
  PerfilEstimacionHospital | null {

  return perfilHospitalActivo;
}


// ==================================================
// ¿EXISTE PERFIL HOSPITAL?
// ==================================================

export function existePerfilHospitalActivo():
  boolean {

  return (
    perfilHospitalActivo !==
    null
  );
}


// ==================================================
// ELIMINAR PERFIL HOSPITAL
// ==================================================

export function eliminarPerfilHospitalActivo():
  void {

  perfilHospitalActivo =
    null;

  fuenteActiva =
    'oms';

  persistirPerfilHospital();

  persistirFuenteActiva();
}


// ==================================================
// USAR OMS
// ==================================================

export function usarFuenteOMS():
  void {

  fuenteActiva =
    'oms';

  persistirFuenteActiva();
}


// ==================================================
// USAR HOSPITAL
// ==================================================

export function usarFuenteHospital():
  boolean {

  if (
    perfilHospitalActivo ===
      null
  ) {

    return false;
  }

  fuenteActiva =
    'hospital';

  persistirFuenteActiva();

  return true;
}