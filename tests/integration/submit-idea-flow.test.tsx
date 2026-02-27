import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IdeaCategory } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/app/actions/ideas', () => ({
  submitIdea: vi.fn(),
}));

import { IdeaForm } from '@/components/ideas/idea-form';

describe('IdeaForm integration', () => {
  it('submits payload and shows success', async () => {
    const onSubmit = vi.fn().mockResolvedValue({
      success: true,
      ideaId: 'idea_1',
      status: 'PENDING',
    });

    render(<IdeaForm onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText(/title/i), { target: { value: 'Improve CI speed' } });
    fireEvent.change(screen.getByLabelText(/description/i), { target: { value: 'Use build cache' } });
    fireEvent.change(screen.getByLabelText(/category/i), { target: { value: IdeaCategory.TECHNOLOGY } });

    fireEvent.click(screen.getByRole('button', { name: /submit idea/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        title: 'Improve CI speed',
        description: 'Use build cache',
        category: IdeaCategory.TECHNOLOGY,
        attachment: null,
      });
    });

    await waitFor(() => {
      expect(screen.getByText(/idea submitted successfully/i)).toBeInTheDocument();
    });
  });

  it('renders field and form errors from action result', async () => {
    const onSubmit = vi.fn().mockResolvedValue({
      success: false,
      formError: 'Please fix validation errors.',
      fieldErrors: {
        title: 'Title is required.',
        attachment: 'Attachment type is not allowed.',
      },
    });

    render(<IdeaForm onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole('button', { name: /submit idea/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/please fix validation errors/i);
      expect(screen.getByText(/title is required/i)).toBeInTheDocument();
      expect(screen.getByText(/attachment type is not allowed/i)).toBeInTheDocument();
    });
  });
});
