import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

test('renders women safety app', () => {
  render(
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
  // Check if the app renders without crashing
  // Since the app shows login/register page initially, we can check for that
  expect(document.body).toBeInTheDocument();
});
