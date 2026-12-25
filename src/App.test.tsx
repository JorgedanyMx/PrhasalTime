// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { App } from './App';

afterEach(cleanup);
test('onboarding, navegación a un verbo y volver', () => {
  window.scrollTo = () => undefined;
  render(<App />);
  fireEvent.click(screen.getByLabelText('Empezar'));
  fireEvent.click(screen.getByRole('button', { name: 'Biblioteca' }));
  fireEvent.click(screen.getByText('put off'));
  expect(screen.getByLabelText('Volver')).toBeTruthy();
  fireEvent.click(screen.getByLabelText('Volver'));
  expect(screen.getByLabelText('Filtro')).toBeTruthy();
});
