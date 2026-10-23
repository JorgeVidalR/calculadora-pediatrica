import {
  buscarPesoPorEdad,
  buscarPesoPorEstaturaSexo,
} from './clinicalWeightTables';


export type SexoPaciente =
  | 'femenino'
  | 'masculino';

export type MetodoEstimacionPeso =
  | 'edad'
  | 'estatura-sexo';

export type EstadoEstimacionPeso =
  | 'pendiente'
  | 'calculado';

export interface DatosEstimacionPorEdad {
  metodo: 'edad';
  edadAnios: number;
  edadMeses: number;
}

export interface DatosEstimacionPorEstatura {
  metodo: 'estatura-sexo';
  estaturaCm: number;
  sexo: SexoPaciente;
}

export type DatosEstimacionPeso =
  | DatosEstimacionPorEdad
  | DatosEstimacionPorEstatura;

export interface ResultadoEstimacionPeso {
  estado: EstadoEstimacionPeso;
  pesoKg: number | null;
  metodo: MetodoEstimacionPeso | null;
  observacion: string;
}

export function estimarPeso(
  datos: DatosEstimacionPeso
): ResultadoEstimacionPeso {
  // -----------------------------------
  // MÉTODO POR EDAD
  // -----------------------------------

  if (datos.metodo === 'edad') {
    const edadTotalMeses =
      datos.edadAnios * 12 +
      datos.edadMeses;

    const peso =
      buscarPesoPorEdad(
        edadTotalMeses
      );

    if (peso === null) {
      return {
        estado: 'pendiente',
        pesoKg: null,
        metodo: 'edad',
        observacion:
          'No existe todavía una tabla clínica validada para estimación de peso según edad.',
      };
    }

    return {
      estado: 'calculado',
      pesoKg: peso,
      metodo: 'edad',
      observacion:
        'Peso estimado utilizando tabla clínica validada según edad.',
    };
  }

  // -----------------------------------
  // MÉTODO ESTATURA + SEXO
  // -----------------------------------

  const peso =
    buscarPesoPorEstaturaSexo(
      datos.estaturaCm,
      datos.sexo
    );

  if (peso === null) {
    return {
      estado: 'pendiente',
      pesoKg: null,
      metodo: 'estatura-sexo',
      observacion:
        'No existe todavía una tabla clínica validada para estimación según estatura y sexo.',
    };
  }

  return {
    estado: 'calculado',
    pesoKg: peso,
    metodo: 'estatura-sexo',
    observacion:
      'Peso estimado utilizando tabla clínica validada según estatura y sexo.',
  };
}