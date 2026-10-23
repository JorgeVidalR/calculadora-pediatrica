import type {
  MetodoEstimacionPeso,
  SexoPaciente,
} from './estimatedWeight';

// --------------------------------------------------
// ESTADO Y METADATA DE TABLAS CLÍNICAS
// --------------------------------------------------

export type EstadoTablaClinica =
  | 'pendiente-validacion'
  | 'validada';

export interface MetadataTablaClinica {
  metodo: MetodoEstimacionPeso;

  estado: EstadoTablaClinica;

  fuente: string | null;

  version: string | null;

  fechaValidacion: string | null;

  responsableValidacion: string | null;

  observacion: string;
}

// --------------------------------------------------
// METADATA: PESO SEGÚN EDAD
// --------------------------------------------------

export const METADATA_PESO_POR_EDAD:
  MetadataTablaClinica = {
    metodo: 'edad',

    estado: 'pendiente-validacion',

    fuente: null,

    version: null,

    fechaValidacion: null,

    responsableValidacion: null,

    observacion:
      'Pendiente de recibir y validar tabla clínica de peso ideal según edad.',
  };

// --------------------------------------------------
// METADATA: PESO SEGÚN ESTATURA + SEXO
// --------------------------------------------------

export const METADATA_PESO_POR_ESTATURA_SEXO:
  MetadataTablaClinica = {
    metodo: 'estatura-sexo',

    estado: 'pendiente-validacion',

    fuente: null,

    version: null,

    fechaValidacion: null,

    responsableValidacion: null,

    observacion:
      'Pendiente de recibir y validar tabla clínica de peso ideal según estatura y sexo.',
  };

// --------------------------------------------------
// TABLA POR EDAD
// --------------------------------------------------

export interface PesoPorEdad {
  edadMeses: number;
  pesoKg: number;
}

export const TABLA_PESO_POR_EDAD:
  PesoPorEdad[] = [
    // Se completará solo con datos
    // clínicos validados.
  ];

// --------------------------------------------------
// TABLA POR ESTATURA + SEXO
// --------------------------------------------------

export interface PesoPorEstaturaSexo {
  estaturaCm: number;
  sexo: SexoPaciente;
  pesoKg: number;
}

export const TABLA_PESO_POR_ESTATURA_SEXO:
  PesoPorEstaturaSexo[] = [
    // Se completará solo con datos
    // clínicos validados.
  ];

// --------------------------------------------------
// OBTENER METADATA
// --------------------------------------------------

export function obtenerMetadataTabla(
  metodo: MetodoEstimacionPeso
): MetadataTablaClinica {
  if (metodo === 'edad') {
    return METADATA_PESO_POR_EDAD;
  }

  return METADATA_PESO_POR_ESTATURA_SEXO;
}

// --------------------------------------------------
// BUSCAR PESO POR EDAD
// --------------------------------------------------

export function buscarPesoPorEdad(
  edadMeses: number
): number | null {
  if (
    METADATA_PESO_POR_EDAD.estado !==
    'validada'
  ) {
    return null;
  }

  const registro =
    TABLA_PESO_POR_EDAD.find(
      (item) =>
        item.edadMeses === edadMeses
    );

  return registro?.pesoKg ?? null;
}

// --------------------------------------------------
// BUSCAR PESO POR ESTATURA + SEXO
// --------------------------------------------------

export function buscarPesoPorEstaturaSexo(
  estaturaCm: number,
  sexo: SexoPaciente
): number | null {
  if (
    METADATA_PESO_POR_ESTATURA_SEXO.estado !==
    'validada'
  ) {
    return null;
  }

  const registro =
    TABLA_PESO_POR_ESTATURA_SEXO.find(
      (item) =>
        item.estaturaCm === estaturaCm &&
        item.sexo === sexo
    );

  return registro?.pesoKg ?? null;
}