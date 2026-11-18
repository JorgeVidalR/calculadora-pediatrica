import {
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  calcularMedicamentos,
} from '../src/domain/medications/medicationRules';

// ==================================================
// FUNCIÓN AUXILIAR
// ==================================================

function obtenerMedicamento(
  pesoKg: number,
  nombre: string
) {
  const medicamentos =
    calcularMedicamentos(
      pesoKg
    );

  const medicamento =
    medicamentos.find(
      (item) =>
        item.nombre === nombre
    );

  if (!medicamento) {
    throw new Error(
      `No se encontró el medicamento: ${nombre}`
    );
  }

  return medicamento;
}

// ==================================================
// TESTS
// ==================================================

describe(
  'Medicamentos según nueva Hoja de PARO',
  () => {

    // ==================================================
    // TOTAL DE MEDICAMENTOS
    // ==================================================

    test(
      'incluye los 23 medicamentos implementados',
      () => {
        const medicamentos =
          calcularMedicamentos(
            5
          );

        expect(
          medicamentos.length
        ).toBe(
          23
        );
      }
    );

    // ==================================================
    // ATROPINA
    // ==================================================

    test(
      'Atropina aplica mínimo de 0.1 mg bajo 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            4,
            'Atropina'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          0.02
        );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          0.1
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          1
        );
      }
    );

    test(
      'Atropina calcula 0.1 mg exactamente a 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Atropina'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          0.1
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          1
        );
      }
    );

    test(
      'Atropina calcula normalmente entre mínimo y máximo',
      () => {
        const resultado =
          obtenerMedicamento(
            10,
            'Atropina'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          0.2
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          2
        );
      }
    );

    test(
      'Atropina llega a 0.5 mg exactamente a 25 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            25,
            'Atropina'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          0.5
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          5
        );
      }
    );

    test(
      'Atropina mantiene máximo de 0.5 mg sobre 25 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            30,
            'Atropina'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          0.5
        );

        expect(
          resultado.volumenMl
        ).toBe(
          5
        );
      }
    );

    // ==================================================
    // ADENOSINA
    // ==================================================

    test(
      'Adenosina coincide con el ejemplo de 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Adenosina'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          0.5
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.1666666667
        );
      }
    );

    // ==================================================
    // AMIODARONA
    // ==================================================

    test(
      'Amiodarona calcula 295 mg para 59 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            59,
            'Amiodarona'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          295
        );
      }
    );

    test(
      'Amiodarona llega a 300 mg exactamente a 60 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            60,
            'Amiodarona'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          300
        );

        expect(
          resultado.volumenMl
        ).toBe(
          60
        );
      }
    );

    test(
      'Amiodarona mantiene máximo de 300 mg sobre 60 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            61,
            'Amiodarona'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          300
        );

        expect(
          resultado.volumenMl
        ).toBe(
          60
        );
      }
    );

        // ==================================================
    // ATRACURIUM
    // ==================================================

    test(
      'Atracurium calcula 0.4 mg/kg para 5 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            5,
            'Atracurium'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          0.4
        );

        expect(
          resultado.unidad
        ).toBe(
          'mg'
        );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          2
        );

        expect(
          resultado.concentracion
        ).toBe(
          10
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.2
        );
      }
    );

    test(
      'Atracurium calcula correctamente para 20 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            20,
            'Atracurium'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          8
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.8
        );
      }
    );

    test(
      'Atracurium mantiene cálculo continuo por peso',
      () => {

        const resultado =
          obtenerMedicamento(
            50,
            'Atracurium'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          20
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          2
        );
      }
    );

    test(
      'Atracurium registra advertencia de parálisis y ventilación',
      () => {

        const resultado =
          obtenerMedicamento(
            10,
            'Atracurium'
          );

        expect(
          resultado.observacion
        ).toContain(
          'parálisis'
        );

        expect(
          resultado.observacion
        ).toContain(
          'ventilación'
        );

        expect(
          resultado.observacion
        ).toContain(
          'TOF'
        );
      }
    );

    test(
      'Atracurium registra que la dosis debe individualizarse',
      () => {

        const resultado =
          obtenerMedicamento(
            10,
            'Atracurium'
          );

        expect(
          resultado.observacion
        ).toContain(
          'Individualizar'
        );
      }
    );

        // ==================================================
    // BICARBONATO 8,4%
    // ==================================================

    test(
      'Bicarbonato calcula 1 mEq/kg para 5 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            5,
            'Bicarbonato 8,4%'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          1
        );

        expect(
          resultado.unidad
        ).toBe(
          'mEq'
        );

        expect(
          resultado.dosisTotal
        ).toBe(
          5
        );

        expect(
          resultado.concentracion
        ).toBe(
          0.5
        );

        expect(
          resultado.volumenMl
        ).toBe(
          10
        );
      }
    );

    test(
      'Bicarbonato mantiene relación dosis volumen de la preparación institucional',
      () => {

        const resultado =
          obtenerMedicamento(
            20,
            'Bicarbonato 8,4%'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          20
        );

        expect(
          resultado.volumenMl
        ).toBe(
          40
        );

        expect(
          resultado.volumenMl *
          resultado.concentracion
        ).toBeCloseTo(
          resultado.dosisTotal
        );
      }
    );

    test(
      'Bicarbonato indica que no es rutinario en paro pediátrico',
      () => {

        const resultado =
          obtenerMedicamento(
            10,
            'Bicarbonato 8,4%'
          );

        expect(
          resultado.observacion
        ).toContain(
          'No administrar rutinariamente'
        );

        expect(
          resultado.observacion
        ).toContain(
          'hiperpotasemia'
        );

        expect(
          resultado.observacion
        ).toContain(
          'bloqueadores de canales de sodio'
        );
      }
    );

    // ==================================================
    // CLORURO DE CALCIO 10%
    // ==================================================

    test(
      'Cloruro de calcio calcula 20 mg/kg para 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Cloruro de Ca 10%'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          20
        );

        expect(
          resultado.dosisTotal
        ).toBe(
          100
        );

        expect(
          resultado.concentracion
        ).toBe(
          50
        );

        expect(
          resultado.volumenMl
        ).toBe(
          2
        );
      }
    );

    test(
      'Cloruro de calcio llega a 1000 mg exactamente a 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            50,
            'Cloruro de Ca 10%'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          1000
        );

        expect(
          resultado.volumenMl
        ).toBe(
          20
        );
      }
    );

    test(
      'Cloruro de calcio mantiene máximo de 1000 mg sobre 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            50.1,
            'Cloruro de Ca 10%'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          1000
        );

        expect(
          resultado.volumenMl
        ).toBe(
          20
        );
      }
    );

    test(
      'Cloruro de calcio mantiene máximo en pesos altos',
      () => {
        const resultado =
          obtenerMedicamento(
            70,
            'Cloruro de Ca 10%'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          1000
        );

        expect(
          resultado.volumenMl
        ).toBe(
          20
        );

        expect(
          resultado.observacion
        ).toContain(
          'hiperpotasemia'
        );
      }
    );

       // ==================================================
    // DIAZEPAM
    // ==================================================

    test(
      'Diazepam calcula 0.3 mg/kg para 5 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            5,
            'Diazepam'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          0.3
        );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          1.5
        );

        expect(
          resultado.concentracion
        ).toBe(
          5
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.3
        );

        expect(
          resultado.preparacion
        ).toBe(
          'Sin diluir'
        );
      }
    );

    test(
      'Diazepam calcula 9.9 mg para 33 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            33,
            'Diazepam'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          9.9
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          1.98
        );
      }
    );

    test(
      'Diazepam alcanza máximo de 10 mg',
      () => {

        const resultado =
          obtenerMedicamento(
            40,
            'Diazepam'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          10
        );

        expect(
          resultado.volumenMl
        ).toBe(
          2
        );
      }
    );

    test(
      'Diazepam mantiene máximo de 10 mg en pesos altos',
      () => {

        const resultado =
          obtenerMedicamento(
            70,
            'Diazepam'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          10
        );

        expect(
          resultado.volumenMl
        ).toBe(
          2
        );

        expect(
          resultado.observacion
        ).toContain(
          'No diluir'
        );
      }
    );

        // ==================================================
    // FENITOÍNA
    // ==================================================

    test(
      'Fenitoína calcula 20 mg/kg para 5 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            5,
            'Fenitoína'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          20
        );

        expect(
          resultado.dosisTotal
        ).toBe(
          100
        );

        expect(
          resultado.concentracion
        ).toBe(
          5
        );

        expect(
          resultado.volumenMl
        ).toBe(
          20
        );
      }
    );

    test(
      'Fenitoína calcula 400 mg para 20 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            20,
            'Fenitoína'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          400
        );

        expect(
          resultado.volumenMl
        ).toBe(
          80
        );
      }
    );

    test(
      'Fenitoína alcanza máximo de 2000 mg a 100 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            100,
            'Fenitoína'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          2000
        );

        expect(
          resultado.volumenMl
        ).toBe(
          400
        );
      }
    );

    test(
      'Fenitoína no supera 2000 mg',
      () => {

        const resultado =
          obtenerMedicamento(
            120,
            'Fenitoína'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          2000
        );

        expect(
          resultado.volumenMl
        ).toBe(
          400
        );
      }
    );

    test(
      'Fenitoína registra velocidad y monitorización',
      () => {

        const resultado =
          obtenerMedicamento(
            10,
            'Fenitoína'
          );

        expect(
          resultado.observacion
        ).toContain(
          '1 mg/kg/min'
        );

        expect(
          resultado.observacion
        ).toContain(
          '50 mg/min'
        );

        expect(
          resultado.observacion
        ).toContain(
          'monitorización cardíaca'
        );
      }
    );

        // ==================================================
    // FENOBARBITAL
    // ==================================================

    test(
      'Fenobarbital calcula 20 mg/kg para 5 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            5,
            'Fenobarbital'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          20
        );

        expect(
          resultado.dosisTotal
        ).toBe(
          100
        );

        expect(
          resultado.concentracion
        ).toBe(
          10
        );

        expect(
          resultado.volumenMl
        ).toBe(
          10
        );
      }
    );

    test(
      'Fenobarbital calcula 400 mg para 20 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            20,
            'Fenobarbital'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          400
        );

        expect(
          resultado.volumenMl
        ).toBe(
          40
        );
      }
    );

    test(
      'Fenobarbital llega al máximo de 1000 mg a 50 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            50,
            'Fenobarbital'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          1000
        );

        expect(
          resultado.volumenMl
        ).toBe(
          100
        );
      }
    );

    test(
      'Fenobarbital no supera 1000 mg',
      () => {

        const resultado =
          obtenerMedicamento(
            60,
            'Fenobarbital'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          1000
        );

        expect(
          resultado.volumenMl
        ).toBe(
          100
        );
      }
    );

    test(
      'Fenobarbital registra velocidad y monitorización',
      () => {

        const resultado =
          obtenerMedicamento(
            10,
            'Fenobarbital'
          );

        expect(
          resultado.observacion
        ).toContain(
          '30 minutos'
        );

        expect(
          resultado.observacion
        ).toContain(
          '1 mg/kg/min'
        );

        expect(
          resultado.observacion
        ).toContain(
          'monitorización cardíaca'
        );
      }
    );

    // ==================================================
    // FENTANILO
    // ==================================================

    test(
      'Fentanilo utiliza mcg como unidad corregida',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Fentanilo'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          2
        );

        expect(
          resultado.unidad
        ).toBe(
          'mcg'
        );

        expect(
          resultado.dosisTotal
        ).toBe(
          10
        );

        expect(
          resultado.concentracion
        ).toBe(
          25
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.4
        );

        expect(
          resultado
            .requiereConfirmacionUnidad
        ).toBeUndefined();

        expect(
          resultado.observacion
        ).toContain(
          'Unidad corregida a mcg'
        );
      }
    );

    // ==================================================
    // FLUMAZENIL
    // ==================================================

    test(
      'Flumazenil calcula correctamente para 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Flumazenil'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          0.05
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.5
        );
      }
    );

    // ==================================================
    // GLUCONATO DE CALCIO 10%
    // ==================================================

    test(
      'Gluconato de calcio calcula 50 mg/kg para 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Gluconato de Ca 10%'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          50
        );

        expect(
          resultado.dosisTotal
        ).toBe(
          250
        );

        expect(
          resultado.concentracion
        ).toBe(
          50
        );

        expect(
          resultado.volumenMl
        ).toBe(
          5
        );
      }
    );

    test(
      'Gluconato de calcio calcula correctamente 1000 mg y 20 ml a 20 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            20,
            'Gluconato de Ca 10%'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          1000
        );

        expect(
          resultado.volumenMl
        ).toBe(
          20
        );
      }
    );

    test(
      'Gluconato de calcio llega a 2500 mg exactamente a 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            50,
            'Gluconato de Ca 10%'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          2500
        );

        expect(
          resultado.volumenMl
        ).toBe(
          50
        );
      }
    );

    test(
      'Gluconato de calcio mantiene máximo institucional de 2500 mg sobre 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            60,
            'Gluconato de Ca 10%'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          2500
        );

        expect(
          resultado.volumenMl
        ).toBe(
          50
        );
      }
    );

    test(
      'Gluconato de calcio mantiene coherencia entre dosis concentración y volumen',
      () => {
        const resultado =
          obtenerMedicamento(
            50,
            'Gluconato de Ca 10%'
          );

        expect(
          resultado.volumenMl *
          resultado.concentracion
        ).toBeCloseTo(
          resultado.dosisTotal
        );
      }
    );

        // ==================================================
    // GLUCOSA 10%
    // ==================================================

    test(
      'Glucosa 10% calcula 0.2 g/kg para 5 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            5,
            'Glucosa 10%'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          0.2
        );

        expect(
          resultado.unidad
        ).toBe(
          'g'
        );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          1
        );

        expect(
          resultado.concentracion
        ).toBeCloseTo(
          0.1
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          10
        );
      }
    );

    test(
      'Glucosa 10% equivale a 2 ml/kg',
      () => {

        const resultado =
          obtenerMedicamento(
            10,
            'Glucosa 10%'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          2
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          20
        );
      }
    );

    test(
      'Glucosa 10% calcula correctamente para 20 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            20,
            'Glucosa 10%'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          4
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          40
        );
      }
    );

    test(
      'Glucosa 10% registra uso para hipoglicemia grave',
      () => {

        const resultado =
          obtenerMedicamento(
            5,
            'Glucosa 10%'
          );

        expect(
          resultado.observacion
        ).toContain(
          'Hipoglicemia grave'
        );

        expect(
          resultado.observacion
        ).toContain(
          '2 ml/kg'
        );

        expect(
          resultado.observacion
        ).toContain(
          'IV/IO'
        );
      }
    );

    // ==================================================
    // KETAMINA
    // ==================================================

    test(
      'Ketamina coincide con los valores de 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Ketamina'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          10
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.2
        );
      }
    );

        // ==================================================
    // LIDOCAÍNA
    // ==================================================

    test(
      'Lidocaína calcula 1 mg/kg para 5 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            5,
            'Lidocaína'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          1
        );

        expect(
          resultado.unidad
        ).toBe(
          'mg'
        );

        expect(
          resultado.dosisTotal
        ).toBe(
          5
        );

        expect(
          resultado.concentracion
        ).toBe(
          2
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          2.5
        );
      }
    );

    test(
      'Lidocaína calcula correctamente para 20 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            20,
            'Lidocaína'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          20
        );

        expect(
          resultado.volumenMl
        ).toBe(
          10
        );
      }
    );

    test(
      'Lidocaína mantiene cálculo continuo por peso',
      () => {

        const resultado =
          obtenerMedicamento(
            50,
            'Lidocaína'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          50
        );

        expect(
          resultado.volumenMl
        ).toBe(
          25
        );
      }
    );

    test(
      'Lidocaína no aplica el antiguo máximo artificial de 100 mg',
      () => {

        const resultado =
          obtenerMedicamento(
            120,
            'Lidocaína'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          120
        );

        expect(
          resultado.volumenMl
        ).toBe(
          60
        );
      }
    );

    test(
      'Lidocaína identifica el contexto de FV TV sin pulso refractaria',
      () => {

        const resultado =
          obtenerMedicamento(
            10,
            'Lidocaína'
          );

        expect(
          resultado.observacion
        ).toContain(
          'FV/TV sin pulso refractaria'
        );

        expect(
          resultado.observacion
        ).toContain(
          'Amiodarona'
        );

        expect(
          resultado.observacion
        ).toContain(
          'IV/IO'
        );
      }
    );

    // ==================================================
    // LORAZEPAM
    // ==================================================

    test(
      'Lorazepam calcula 0.1 mg/kg para 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Lorazepam'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          0.1
        );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          0.5
        );

        expect(
          resultado.concentracion
        ).toBe(
          2
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.25
        );
      }
    );

    test(
      'Lorazepam llega a 4 mg exactamente a 40 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            40,
            'Lorazepam'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          4
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          2
        );
      }
    );

    test(
      'Lorazepam mantiene máximo de 4 mg sobre 40 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            40.1,
            'Lorazepam'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          4
        );

        expect(
          resultado.volumenMl
        ).toBe(
          2
        );
      }
    );

    test(
      'Lorazepam no supera 4 mg en pesos altos',
      () => {
        const resultado =
          obtenerMedicamento(
            70,
            'Lorazepam'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          4
        );

        expect(
          resultado.volumenMl
        ).toBe(
          2
        );
      }
    );

    // ==================================================
    // MIDAZOLAM
    // ==================================================

    test(
      'Midazolam calcula 4.95 mg exactamente a 16.5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            16.5,
            'Midazolam'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          4.95
        );
      }
    );

    test(
      'Midazolam limita la dosis a 5 mg sobre 16.5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            16.6,
            'Midazolam'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          5
        );

        expect(
          resultado.volumenMl
        ).toBe(
          5
        );
      }
    );

    // ==================================================
    // MORFINA
    // ==================================================

    test(
      'Morfina coincide con los valores de 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Morfina'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          0.5
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.5
        );
      }
    );

    // ==================================================
    // NALOXONA
    // ==================================================

    test(
      'Naloxona calcula 400 mcg exactamente a 40 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            40,
            'Naloxona'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          10
        );

        expect(
          resultado.unidad
        ).toBe(
          'mcg'
        );

        expect(
          resultado.dosisTotal
        ).toBe(
          400
        );

        expect(
          resultado.concentracion
        ).toBe(
          40
        );

        expect(
          resultado.volumenMl
        ).toBe(
          10
        );

        expect(
          resultado
            .requiereConfirmacionUnidad
        ).toBeUndefined();
      }
    );

    test(
      'Naloxona mantiene máximo de 400 mcg sobre 40 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            40.1,
            'Naloxona'
          );

        expect(
          resultado.unidad
        ).toBe(
          'mcg'
        );

        expect(
          resultado.dosisTotal
        ).toBe(
          400
        );

        expect(
          resultado.concentracion
        ).toBe(
          40
        );

        expect(
          resultado.volumenMl
        ).toBe(
          10
        );

        expect(
          resultado
            .requiereConfirmacionUnidad
        ).toBeUndefined();
      }
    );

        // ==================================================
    // NEOSTIGMINA
    // ==================================================

    test(
      'Neostigmina calcula 0.05 mg/kg para 5 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            5,
            'Neostigmina'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          0.05
        );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          0.25
        );

        expect(
          resultado.concentracion
        ).toBe(
          0.5
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.5
        );
      }
    );

    test(
      'Neostigmina calcula 2.5 mg para 50 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            50,
            'Neostigmina'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          2.5
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          5
        );
      }
    );

    test(
      'Neostigmina mantiene cálculo continuo sobre 50 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            60,
            'Neostigmina'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          3
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          6
        );
      }
    );

    test(
      'Neostigmina alcanza máximo absoluto de 5 mg',
      () => {

        const resultado =
          obtenerMedicamento(
            100,
            'Neostigmina'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          5
        );

        expect(
          resultado.volumenMl
        ).toBe(
          10
        );
      }
    );

    test(
      'Neostigmina no supera 5 mg',
      () => {

        const resultado =
          obtenerMedicamento(
            120,
            'Neostigmina'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          5
        );

        expect(
          resultado.volumenMl
        ).toBe(
          10
        );
      }
    );

    test(
      'Neostigmina identifica reversión neuromuscular y anticolinérgico',
      () => {

        const resultado =
          obtenerMedicamento(
            20,
            'Neostigmina'
          );

        expect(
          resultado.observacion
        ).toContain(
          'bloqueo neuromuscular'
        );

        expect(
          resultado.observacion
        ).toContain(
          'TOF'
        );

        expect(
          resultado.observacion
        ).toContain(
          'atropina o glicopirrolato'
        );
      }
    );

    // ==================================================
    // ROCURONIO
    // ==================================================

    test(
      'Rocuronio calcula 0.6 mg/kg para 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Rocuronio'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          0.6
        );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          3
        );

        expect(
          resultado.concentracion
        ).toBe(
          10
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.3
        );
      }
    );

    test(
      'Rocuronio calcula 30 mg exactamente a 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            50,
            'Rocuronio'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          30
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          3
        );
      }
    );

    test(
      'Rocuronio mantiene 0.6 mg/kg sobre 50 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            50.1,
            'Rocuronio'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          30.06
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          3.006
        );
      }
    );

    test(
      'Rocuronio no aplica el antiguo límite de 2.5 mg',
      () => {
        const resultado =
          obtenerMedicamento(
            60,
            'Rocuronio'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          36
        );

        expect(
          resultado.dosisTotal
        ).not.toBe(
          2.5
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          3.6
        );
      }
    );

    // ==================================================
    // VECURONIO
    // ==================================================

    test(
      'Vecuronio coincide con los valores de 5 kg',
      () => {
        const resultado =
          obtenerMedicamento(
            5,
            'Vecuronio'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          0.5
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          5
        );
      }
    );

        // ==================================================
    // VERAPAMILO
    // ==================================================

    test(
      'Verapamilo calcula 0.1 mg/kg para 5 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            5,
            'Verapamilo'
          );

        expect(
          resultado.dosisPorKg
        ).toBe(
          0.1
        );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          0.5
        );

        expect(
          resultado.concentracion
        ).toBe(
          2.5
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          0.2
        );
      }
    );

    test(
      'Verapamilo calcula 4 mg para 40 kg',
      () => {

        const resultado =
          obtenerMedicamento(
            40,
            'Verapamilo'
          );

        expect(
          resultado.dosisTotal
        ).toBeCloseTo(
          4
        );

        expect(
          resultado.volumenMl
        ).toBeCloseTo(
          1.6
        );
      }
    );

    test(
      'Verapamilo alcanza máximo inicial de 5 mg',
      () => {

        const resultado =
          obtenerMedicamento(
            50,
            'Verapamilo'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          5
        );

        expect(
          resultado.volumenMl
        ).toBe(
          2
        );
      }
    );

    test(
      'Verapamilo no supera 5 mg como dosis inicial',
      () => {

        const resultado =
          obtenerMedicamento(
            80,
            'Verapamilo'
          );

        expect(
          resultado.dosisTotal
        ).toBe(
          5
        );

        expect(
          resultado.volumenMl
        ).toBe(
          2
        );
      }
    );

    test(
      'Verapamilo registra advertencias de seguridad',
      () => {

        const resultado =
          obtenerMedicamento(
            20,
            'Verapamilo'
          );

        expect(
          resultado.observacion
        ).toContain(
          'evaluación experta'
        );

        expect(
          resultado.observacion
        ).toContain(
          'ECG'
        );

        expect(
          resultado.observacion
        ).toContain(
          'neonatos y lactantes'
        );
      }
    );
  }
);