import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RsvpSection } from '@/components/invitation/RsvpSection';
import * as guestsService from '@/services/guestsService';

vi.mock('@/services/guestsService', () => ({
  submitGuestRsvp: vi.fn().mockResolvedValue({ id: 'maria-torres' }),
}));

describe('RsvpSection', () => {
  it('muestra únicamente los campos de nombre completo y confirmación y permite enviar', async () => {
    const user = userEvent.setup();
    render(<RsvpSection />);

    expect(screen.getByLabelText(/Nombre completo/i)).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Sí asistiré/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /No podré asistir/i })).toBeInTheDocument();
    expect(screen.queryByLabelText(/acompañantes/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/comentario/i)).not.toBeInTheDocument();

    await user.type(screen.getByLabelText(/Nombre completo/i), 'María Torres');
    await user.click(screen.getByRole('button', { name: /Confirmar asistencia/i }));

    await waitFor(() => {
      expect(guestsService.submitGuestRsvp).toHaveBeenCalledWith({
        fullName: 'María Torres',
        attendance: 'yes',
        companions: 0,
        comment: '',
      });
    });

    expect(screen.getByText(/¡Confirmación registrada!/i)).toBeInTheDocument();
  });
});
