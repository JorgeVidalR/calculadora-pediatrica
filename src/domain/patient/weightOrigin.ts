export type OrigenPeso = 'medido' | 'estimado';

export interface PesoPaciente {
  pesoKg: number;
  origen: OrigenPeso;
  metodoEstimacion?: string;
}

export function obtenerEtiquetaOrigenPeso(
  origen: OrigenPeso
): string {
  if (origen === 'estimado') {
    return 'PESO ESTIMADO';
  }

  return 'PESO MEDIDO';
}