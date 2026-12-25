// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { App } from '../App';
import { useSettings } from '../stores/settings';

test('Crear abre el asistente y se puede cerrar', () => {
  window.scrollTo = () => undefined;
  useSettings.setState({ onboarded: true });
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Ajustes' }));
  fireEvent.click(screen.getByText('Contenido adicional'));
  fireEvent.click(screen.getByText('Crear'));
  expect(screen.getByText('¿Qué phrasal verb?')).toBeTruthy();
  fireEvent.click(screen.getByLabelText('Cerrar sin terminar'));
  expect(screen.queryByRole('dialog')).toBeNull();
});
