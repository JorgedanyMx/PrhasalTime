import { expect, test } from 'vitest';
import { useUi } from './ui';

test('Atrás cierra el detalle, vuelve a Aprender y luego sale', () => {
  useUi.getState().go('Biblioteca');
  useUi.getState().open('put off');
  expect([useUi.getState().back(), useUi.getState().detail]).toEqual([true, null]);
  expect([useUi.getState().back(), useUi.getState().tab]).toEqual([true, 'Aprender']);
  expect(useUi.getState().back()).toBe(false);
});
