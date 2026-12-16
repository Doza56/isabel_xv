import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, afterEach } from 'vitest';
import { CountdownSection } from '@/components/invitation/CountdownSection';

describe('CountdownSection', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('muestra el mensaje especial el día del evento en Lima', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-22T15:00:00Z')); // 10:00 AM en Lima

    render(
      <MemoryRouter>
        <CountdownSection />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/¡HOY CELEBRAMOS LOS XV AÑOS DE ISABEL!/i)
    ).toBeInTheDocument();
  });
});
