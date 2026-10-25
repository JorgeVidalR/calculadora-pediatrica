import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  calcularDesfibrilacion,
} from '../src/domain/resuscitation/energy';

import {
  calcularCardioversion,
} from '../src/domain/resuscitation/cardioversion';

describe('Energía para reanimación', () => {
  test('desfibrilación para 5 kg', () => {
    const resultado =
      calcularDesfibrilacion(5);

    expect(
      resultado.dosis2JouleKg
    ).toBe(10);

    expect(
      resultado.dosis4JouleKg
    ).toBe(20);
  });

  test('desfibrilación para 10 kg', () => {
    const resultado =
      calcularDesfibrilacion(10);

    expect(
      resultado.dosis2JouleKg
    ).toBe(20);

    expect(
      resultado.dosis4JouleKg
    ).toBe(40);
  });

  test('reproduce el truncamiento del Excel', () => {
    const resultado =
      calcularDesfibrilacion(12.8);

    expect(
      resultado.dosis2JouleKg
    ).toBe(25);

    expect(
      resultado.dosis4JouleKg
    ).toBe(51);
  });

  test('cardioversión para 10 kg', () => {
    const resultado =
      calcularCardioversion(10);

    expect(
      resultado.dosis05JouleKg
    ).toBe(5);

    expect(
      resultado.dosis1JouleKg
    ).toBe(10);
  });
});