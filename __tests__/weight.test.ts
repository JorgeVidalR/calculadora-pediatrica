import { describe, expect, test } from '@jest/globals';

import {
  convertirPeso,
  validarPeso,
} from '../src/domain/patient/weight';

describe('Validación del peso del paciente', () => {

  test('acepta un peso pediátrico habitual', () => {
    const resultado = validarPeso('10');

    expect(resultado.valido).toBe(true);
    expect(resultado.requiereConfirmacion).toBe(false);
    expect(resultado.pesoKg).toBe(10);
  });

  test('acepta exactamente 30 kg sin advertencia', () => {
    const resultado = validarPeso('30');

    expect(resultado.valido).toBe(true);
    expect(resultado.requiereConfirmacion).toBe(false);
  });

  test('solicita confirmación cuando supera 30 kg', () => {
    const resultado = validarPeso('31');

    expect(resultado.valido).toBe(true);
    expect(resultado.requiereConfirmacion).toBe(true);
  });

  test('rechaza peso igual a cero', () => {
    const resultado = validarPeso('0');

    expect(resultado.valido).toBe(false);
  });

  test('rechaza peso negativo', () => {
    const resultado = validarPeso('-5');

    expect(resultado.valido).toBe(false);
  });

  test('rechaza un campo vacío', () => {
    const resultado = validarPeso('');

    expect(resultado.valido).toBe(false);
  });

  test('acepta coma decimal', () => {
    const peso = convertirPeso('12,5');

    expect(peso).toBe(12.5);
  });

  test('acepta punto decimal', () => {
    const peso = convertirPeso('12.5');

    expect(peso).toBe(12.5);
  });

});