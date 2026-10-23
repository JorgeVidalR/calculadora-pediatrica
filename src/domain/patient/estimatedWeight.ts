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
  void datos;

  return {
    estado: 'pendiente',
    pesoKg: null,
    metodo: null,
    observacion:
      'Pendiente de incorporar tablas clínicas validadas para estimación de peso.',
  };
}