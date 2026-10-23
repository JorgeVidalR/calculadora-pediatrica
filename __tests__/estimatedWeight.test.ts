import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  estimarPeso,
} from '../src/domain/patient/estimatedWeight';

describe('Estimación de peso', () => {
  test(
    'no calcula un peso mientras no existan tablas clínicas validadas',
    () => {
      const resultado = estimarPeso({
        edadAnios: 4,
        edadMeses: 0,
        estaturaCm: 104,
        sexo: 'masculino',
      });

      expect(resultado.estado).toBe(
        'pendiente'
      );

      expect(resultado.pesoKg).toBeNull();

      expect(resultado.metodo).toBeNull();

      expect(
        resultado.observacion
      ).toContain('Pendiente');
    }
  );

  test(
    'no inventa peso para paciente femenino',
    () => {
      const resultado = estimarPeso({
        edadAnios: 8,
        edadMeses: 6,
        estaturaCm: 130,
        sexo: 'femenino',
      });

      expect(resultado.estado).toBe(
        'pendiente'
      );

      expect(resultado.pesoKg).toBeNull();
    }
  );

  test(
    'no inventa peso para un lactante',
    () => {
      const resultado = estimarPeso({
        edadAnios: 0,
        edadMeses: 6,
        estaturaCm: 65,
        sexo: 'masculino',
      });

      expect(resultado.estado).toBe(
        'pendiente'
      );

      expect(resultado.pesoKg).toBeNull();
    }
  );
});