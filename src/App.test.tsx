// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { App } from './App';

afterEach(cleanup);
test('onboarding, navegación a un verbo y volver', () => {
  window.scrollTo = () => undefined;
  render(<App />);
  fireEvent.click(screen.getByText('Empezar'));
  fireEvent.click(screen.getByRole('button', { name: 'Biblioteca' }));
  fireEvent.click(screen.getByText('put off'));
  expect(screen.getByText('← Volver')).toBeTruthy();
  fireEvent.click(screen.getByText('← Volver'));
  expect(screen.getByLabelText('Filtro')).toBeTruthy();
});
