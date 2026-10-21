export type EstadoReglaClinica =
  | 'pendiente'
  | 'validada'
  | 'implementada'
  | 'verificada';

export interface Medicamento {
  id?: number;
  nombre: string;
  prioridad: number;
  activo: boolean;
}

export interface ReglaClinica {
  id?: number;
  medicamentoId?: number;
  codigo: string;
  descripcion: string;
  unidad?: string;
  formulaTexto?: string;
  fuente: string;
  estado: EstadoReglaClinica;
}