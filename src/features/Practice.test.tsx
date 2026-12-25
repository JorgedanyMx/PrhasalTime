// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { App } from '../App';
import { useSettings } from '../stores/settings';

test('en un ejercicio no hay barra y salir pide confirmación', () => {
  window.scrollTo = () => undefined;
  useSettings.setState({ onboarded: true });
  render(<App />);
  fireEvent.click(screen.getByText('Práctica libre'));
  expect(screen.queryByRole('navigation')).toBeNull();
  fireEvent.click(screen.getByLabelText('Salir del ejercicio'));
  fireEvent.click(screen.getByText('Seguir aquí'));
  fireEvent.click(screen.getByLabelText('Salir del ejercicio'));
  fireEvent.click(screen.getByText('Salir'));
  expect(screen.getByRole('navigation')).toBeTruthy();
  expect(screen.getByText('Mis Rutas')).toBeTruthy();
});
