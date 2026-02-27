import { IdeaCategory, IdeaStatus } from '@prisma/client';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/app/actions/ideas', () => ({
  evaluateIdea: vi.fn(),
}));

import { IdeaDetail } from '@/components/ideas/idea-detail';
import { IdeaList } from '@/components/ideas/idea-list';

const baseIdea = {
  id: 'idea_1',
  title: 'Cost optimization',
  category: IdeaCategory.COST_REDUCTION,
  status: IdeaStatus.UNDER_REVIEW,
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

describe('evaluation access control flow', () => {
  it('does not render evaluation mutation controls for submitter list view', () => {
    render(<IdeaList ideas={[baseIdea]} emptyMessage="none" showEvaluationControls={false} />);

    expect(screen.queryByLabelText(/next status/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /save evaluation/i })).not.toBeInTheDocument();
  });

  it('detail view remains read-only for submitter context', () => {
    render(
      <IdeaDetail
        idea={{
          ...baseIdea,
          description: 'description',
          attachment: null,
        }}
        showAuthor={false}
      />,
    );

    expect(screen.queryByRole('button', { name: /save evaluation/i })).not.toBeInTheDocument();
    expect(screen.getByText(/status: under_review/i)).toBeInTheDocument();
  });
});
