import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  calcularAdrenalina,
} from '../src/domain/medications/adrenaline';

describe('Cálculo de Adrenalina', () => {
  test('calcula correctamente para 5 kg', () => {
    const resultado =
      calcularAdrenalina(5);

    expect(
      resultado.dosisTotalMg
    ).toBeCloseTo(0.05);

    expect(
      resultado.volumenMl
    ).toBeCloseTo(0.5);
  });

  test('calcula correctamente para 10 kg', () => {
    const resultado =
      calcularAdrenalina(10);

    expect(
      resultado.dosisTotalMg
    ).toBeCloseTo(0.1);

    expect(
      resultado.volumenMl
    ).toBeCloseTo(1);
  });

  test('calcula correctamente para 20 kg', () => {
    const resultado =
      calcularAdrenalina(20);

    expect(
      resultado.dosisTotalMg
    ).toBeCloseTo(0.2);

    expect(
      resultado.volumenMl
    ).toBeCloseTo(2);
  });
});