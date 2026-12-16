import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MainInvitationSection } from '@/components/invitation/MainInvitationSection';

describe('MainInvitationSection', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        headers: new Headers(),
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renderiza la composición editorial con los datos oficiales del evento', () => {
    render(
      <MemoryRouter>
        <MainInvitationSection />
      </MemoryRouter>
    );

    expect(screen.getByText('MIS XV AÑOS')).toBeInTheDocument();
    expect(screen.getByText('Isabel')).toBeInTheDocument();
    expect(
      screen.getByText(/Te invito a celebrar mis quince años junto a mis seres queridos/i)
    ).toBeInTheDocument();
    expect(screen.getByText('MARTES')).toBeInTheDocument();
    expect(screen.getByText('22')).toBeInTheDocument();
    expect(screen.getByText('DICIEMBRE')).toBeInTheDocument();
    expect(screen.getByText('2026')).toBeInTheDocument();
    expect(screen.getByText('02:00 PM')).toBeInTheDocument();
    expect(screen.getByText('Finca Viviana')).toBeInTheDocument();
    expect(
      screen.getByText(/Prolongación Trujillo #1501, El Tambo - Huancayo, Perú/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Código de vestimenta:/i)).toBeInTheDocument();
    expect(screen.getByText('Formal')).toBeInTheDocument();

    const mapsLink = screen.getByRole('link', { name: /Cómo llegar en Google Maps/i });
    expect(mapsLink).toHaveAttribute('href', 'https://maps.app.goo.gl/xKWrA7gRjVJRK2FM6');

    const rsvpLinks = screen.getAllByRole('link', { name: /Confirmar asistencia/i });
    expect(rsvpLinks.some((link) => link.getAttribute('href') === '#confirmar')).toBe(true);
  });
});
