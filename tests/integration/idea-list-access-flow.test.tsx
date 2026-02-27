import { IdeaCategory, IdeaStatus } from '@prisma/client';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/app/actions/ideas', () => ({
  evaluateIdea: vi.fn(),
}));

import { IdeaList } from '@/components/ideas/idea-list';
import { IdeaDetail } from '@/components/ideas/idea-detail';

const baseIdea = {
  id: 'idea_1',
  title: 'Improve process',
  category: IdeaCategory.PROCESS_IMPROVEMENT,
  status: IdeaStatus.PENDING,
  evaluationComment: null,
  evaluatedAt: null,
  evaluatedBy: null,
  createdAt: new Date('2026-02-27T00:00:00.000Z'),
  author: {
    id: 'submitter_1',
    fullName: 'Submitter One',
    email: 'submitter@epam.com',
  },
};

describe('idea list and detail flows', () => {
  it('shows empty-state message when no ideas are available', () => {
    render(<IdeaList ideas={[]} emptyMessage="No ideas submitted yet. Submit your first idea." />);

    expect(screen.getByText(/no ideas submitted yet/i)).toBeInTheDocument();
  });

  it('renders idea list rows and links', () => {
    render(<IdeaList ideas={[baseIdea]} emptyMessage="none" />);

    const link = screen.getByRole('link', { name: /improve process/i });
    expect(link).toHaveAttribute('href', '/ideas/idea_1');
    expect(screen.getByText(/category: process improvement/i)).toBeInTheDocument();
  });

  it('shows submitter information for admin list view', () => {
    render(<IdeaList ideas={[baseIdea]} emptyMessage="none" showAuthor />);

    expect(screen.getByText(/submitter: submitter one/i)).toBeInTheDocument();
  });

  it('renders detail with attachment link when provided', () => {
    render(
      <IdeaDetail
        idea={{
          ...baseIdea,
          description: 'Detailed description',
          attachment: {
            id: 'att_1',
            originalFileName: 'idea.pdf',
            mimeType: 'application/pdf',
            sizeBytes: 2048,
          },
        }}
        showAuthor
      />,
    );

    const link = screen.getByRole('link', { name: /idea.pdf/i });
    expect(link).toHaveAttribute('href', '/api/ideas/attachments/att_1');
    expect(screen.getByText(/detailed description/i)).toBeInTheDocument();
  });

  it('renders no-attachment text when attachment does not exist', () => {
    render(
      <IdeaDetail
        idea={{
          ...baseIdea,
          description: 'Detailed description',
          attachment: null,
        }}
        showAuthor={false}
      />,
    );

    expect(screen.getByText(/no attachment/i)).toBeInTheDocument();
  });
});
