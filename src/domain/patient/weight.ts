export const PESO_PEDIATRICO_HABITUAL_KG = 30;

export type ResultadoValidacionPeso = {
  valido: boolean;
  requiereConfirmacion: boolean;
  pesoKg?: number;
  mensaje?: string;
};

export function convertirPeso(texto: string): number | null {
  const normalizado = texto.trim().replace(',', '.');

  if (!normalizado) {
    return null;
  }

  const peso = Number(normalizado);

  if (Number.isNaN(peso)) {
    return null;
  }

  return peso;
}

export function validarPeso(
  texto: string
): ResultadoValidacionPeso {
  const peso = convertirPeso(texto);

  if (peso === null) {
    return {
      valido: false,
      requiereConfirmacion: false,
      mensaje: 'Ingrese un peso válido.',
    };
  }

  if (peso <= 0) {
    return {
      valido: false,
      requiereConfirmacion: false,
      mensaje: 'El peso debe ser mayor a 0 kg.',
    };
  }

  if (peso > PESO_PEDIATRICO_HABITUAL_KG) {
    return {
      valido: true,
      requiereConfirmacion: true,
      pesoKg: peso,
      mensaje:
        'El peso supera los 30 kg definidos como rango pediátrico habitual.',
    };
  }

  return {
    valido: true,
    requiereConfirmacion: false,
    pesoKg: peso,
  };
}