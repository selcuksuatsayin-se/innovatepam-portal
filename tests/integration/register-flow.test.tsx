import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/app/actions/auth', () => ({
  registerUser: vi.fn(),
}));

import { RegisterForm } from '@/components/auth/register-form';

describe('RegisterForm', () => {
  it('submits form values through registration action', async () => {
    const onSubmit = vi.fn().mockResolvedValue({ status: 'success' });

    render(<RegisterForm onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: 'Jane Doe' },
    });
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'jane@epam.com' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'StrongPass1' },
    });

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      fullName: 'Jane Doe',
      email: 'jane@epam.com',
      password: 'StrongPass1',
    });
  });
});
