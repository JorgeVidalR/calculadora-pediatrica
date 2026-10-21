import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  obtenerEquipamiento,
} from '../src/domain/equipment/equipment';

describe('Equipamiento según peso', () => {
  test('obtiene la fila exacta de 10 kg', () => {
    const resultado =
      obtenerEquipamiento(10);

    expect(resultado).not.toBeNull();

    expect(
      resultado?.pesoReferencia
    ).toBe(10);

    expect(
      resultado?.tet
    ).toBe(4.5);

    expect(
      resultado?.distanciaLabio
    ).toBe(11);

    expect(
      resultado?.distanciaNariz
    ).toBe(14);

    expect(
      resultado?.hojaLaringoscopio
    ).toBe('1');

    expect(
      resultado?.sondaAspiracion
    ).toBe(8);

    expect(
      resultado?.sng
    ).toBe(10);

    expect(
      resultado?.sondaFoley
    ).toBe(8);

    expect(
      resultado?.sondaPleural
    ).toBe('14 - 18');
  });

  test('13 kg utiliza la referencia de 12 kg', () => {
    const resultado =
      obtenerEquipamiento(13);

    expect(
      resultado?.pesoReferencia
    ).toBe(12);

    expect(
      resultado?.tet
    ).toBe(4.5);

    expect(
      resultado?.hojaLaringoscopio
    ).toBe('2');
  });

  test('30 kg utiliza la referencia de 28 kg', () => {
    const resultado =
      obtenerEquipamiento(30);

    expect(
      resultado?.pesoReferencia
    ).toBe(28);

    expect(
      resultado?.tet
    ).toBe(6.5);

    expect(
      resultado?.hojaLaringoscopio
    ).toBe('3');
  });

  test('un peso menor al mínimo devuelve null', () => {
    const resultado =
      obtenerEquipamiento(0.3);

    expect(resultado).toBeNull();
  });
});