import { IdeaCategory } from '@prisma/client';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/app/actions/ideas', () => ({
  submitIdea: vi.fn(),
}));

import { IdeaForm } from '@/components/ideas/idea-form';
import { IdeaList } from '@/components/ideas/idea-list';
import { IdeaDetail } from '@/components/ideas/idea-detail';

const sampleIdea = {
  id: 'idea_1',
  title: 'Accessible title',
  category: IdeaCategory.TECHNOLOGY,
  status: 'PENDING',
  createdAt: new Date('2026-02-27T00:00:00.000Z'),
  author: {
    fullName: 'Submitter One',
    email: 'submitter@epam.com',
  },
};

describe('idea component accessibility and responsiveness', () => {
  it('renders form controls with labels and responsive container classes', () => {
    const { container } = render(<IdeaForm onSubmit={vi.fn().mockResolvedValue({ success: true, ideaId: '1', status: 'PENDING' })} />);

    expect(screen.getByRole('heading', { name: /submit idea/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/attachment/i)).toBeInTheDocument();
    expect(container.querySelector('form')?.className).toContain('w-full');
    expect(container.querySelector('form')?.className).toContain('max-w-2xl');
  });

  it('renders idea list with semantic links and responsive container classes', () => {
    const { container } = render(<IdeaList ideas={[sampleIdea]} emptyMessage="none" />);

    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /accessible title/i })).toHaveAttribute('href', '/ideas/idea_1');
    expect(container.querySelector('section')?.className).toContain('w-full');
    expect(container.querySelector('section')?.className).toContain('max-w-4xl');
  });

  it('renders detail heading/description and hides submitter when not requested', () => {
    const { container } = render(
      <IdeaDetail
        idea={{
          ...sampleIdea,
          description: 'Full idea details',
          attachment: null,
        }}
        showAuthor={false}
      />,
    );

    expect(screen.getByRole('heading', { name: /accessible title/i })).toBeInTheDocument();
    expect(screen.getByText(/full idea details/i)).toBeInTheDocument();
    expect(screen.queryByText(/submitter:/i)).not.toBeInTheDocument();
    expect(container.querySelector('section')?.className).toContain('w-full');
    expect(container.querySelector('section')?.className).toContain('max-w-3xl');
  });
});
