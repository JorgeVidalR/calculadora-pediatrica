import type {
  SexoPaciente,
} from './estimatedWeight';

// --------------------------------------------------
// TABLA DE PESO IDEAL SEGÚN EDAD
// --------------------------------------------------

export interface PesoPorEdad {
  edadMeses: number;
  pesoKg: number;
}

// IMPORTANTE:
// Esta tabla debe completarse únicamente
// con información clínica validada.
//
// No agregar valores aproximados ni inventados.
export const TABLA_PESO_POR_EDAD: PesoPorEdad[] = [
  // Ejemplo de estructura:
  //
  // {
  //   edadMeses: 12,
  //   pesoKg: 0,
  // },
];

// --------------------------------------------------
// TABLA DE PESO IDEAL SEGÚN ESTATURA Y SEXO
// --------------------------------------------------

export interface PesoPorEstaturaSexo {
  estaturaCm: number;
  sexo: SexoPaciente;
  pesoKg: number;
}

// IMPORTANTE:
// Esta tabla debe completarse únicamente
// con información clínica validada.
export const TABLA_PESO_POR_ESTATURA_SEXO:
  PesoPorEstaturaSexo[] = [
    // Ejemplo de estructura:
    //
    // {
    //   estaturaCm: 100,
    //   sexo: 'masculino',
    //   pesoKg: 0,
    // },
  ];

// --------------------------------------------------
// BÚSQUEDA POR EDAD
// --------------------------------------------------

export function buscarPesoPorEdad(
  edadMeses: number
): number | null {
  const registro =
    TABLA_PESO_POR_EDAD.find(
      (item) =>
        item.edadMeses === edadMeses
    );

  return registro?.pesoKg ?? null;
}

// --------------------------------------------------
// BÚSQUEDA POR ESTATURA Y SEXO
// --------------------------------------------------

export function buscarPesoPorEstaturaSexo(
  estaturaCm: number,
  sexo: SexoPaciente
): number | null {
  const registro =
    TABLA_PESO_POR_ESTATURA_SEXO.find(
      (item) =>
        item.estaturaCm === estaturaCm &&
        item.sexo === sexo
    );

  return registro?.pesoKg ?? null;
}