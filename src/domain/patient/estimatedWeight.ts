export type SexoPaciente =
  | 'femenino'
  | 'masculino';

export interface DatosEstimacionPeso {
  edadAnios: number;
  edadMeses: number;
  estaturaCm: number;
  sexo: SexoPaciente;
}

export type EstadoEstimacionPeso =
  | 'pendiente'
  | 'calculado';

export interface ResultadoEstimacionPeso {
  estado: EstadoEstimacionPeso;
  pesoKg: number | null;
  metodo: string | null;
  observacion: string;
}

export function estimarPeso(
  datos: DatosEstimacionPeso
): ResultadoEstimacionPeso {
  // Evita advertencia de variable no utilizada.
  void datos;

  return {
    estado: 'pendiente',
    pesoKg: null,
    metodo: null,
    observacion:
      'Pendiente de incorporar tablas clínicas validadas para estimación de peso.',
  };
}