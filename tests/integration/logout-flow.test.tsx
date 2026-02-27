import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

const mockLogoutUser = vi.fn();

vi.mock('@/app/actions/auth', () => ({
  logoutUser: (...args: unknown[]) => mockLogoutUser(...args),
}));

import { LogoutButton } from '@/components/auth/logout-button';

describe('LogoutButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLogoutUser.mockResolvedValue({ status: 'success' });
  });

  it('renders a sign out button', () => {
    render(<LogoutButton />);

    expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument();
  });

  it('calls logoutUser when clicked', async () => {
    render(<LogoutButton />);

    fireEvent.click(screen.getByRole('button', { name: /sign out/i }));

    expect(mockLogoutUser).toHaveBeenCalledTimes(1);
  });
});
