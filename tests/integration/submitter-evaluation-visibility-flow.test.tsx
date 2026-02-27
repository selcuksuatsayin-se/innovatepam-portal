import { IdeaCategory, IdeaStatus } from '@prisma/client';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/app/actions/ideas', () => ({
  evaluateIdea: vi.fn(),
}));

import { IdeaDetail } from '@/components/ideas/idea-detail';
import { IdeaList } from '@/components/ideas/idea-list';

const submitterIdea = {
  id: 'idea_1',
  title: 'Improve onboarding',
  category: IdeaCategory.PROCESS_IMPROVEMENT,
  status: IdeaStatus.REJECTED,
  evaluationComment: 'Please provide measurable impact.',
  evaluatedAt: new Date('2026-02-27T02:30:00.000Z'),
  evaluatedBy: {
    id: 'admin_1',
    fullName: 'Admin One',
    email: 'admin@epam.com',
    role: 'ADMIN',
  },
  createdAt: new Date('2026-02-27T00:00:00.000Z'),
  author: {
    id: 'submitter_1',
    fullName: 'Submitter One',
    email: 'submitter@epam.com',
  },
};

describe('submitter evaluation visibility flow', () => {
  it('shows evaluation status and feedback in list rows', () => {
    render(<IdeaList ideas={[submitterIdea]} emptyMessage="none" />);

    expect(screen.getByText(/status: rejected/i)).toBeInTheDocument();
    expect(screen.getByText(/feedback: please provide measurable impact/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /save evaluation/i })).not.toBeInTheDocument();
  });

  it('shows evaluation section in idea detail view', () => {
    render(
      <IdeaDetail
        idea={{
          ...submitterIdea,
          description: 'Detailed context',
          attachment: null,
        }}
        showAuthor={false}
      />,
    );

    expect(screen.getByText(/status: rejected/i)).toBeInTheDocument();
    expect(screen.getByText(/feedback: please provide measurable impact/i)).toBeInTheDocument();
    expect(screen.getByText(/last evaluated:/i)).toBeInTheDocument();
  });
});
