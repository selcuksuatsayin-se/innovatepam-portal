import { IdeaCategory, IdeaStatus } from '@prisma/client';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/app/actions/ideas', () => ({
  evaluateIdea: vi.fn(),
}));

import { IdeaList } from '@/components/ideas/idea-list';
import { EvaluationForm } from '@/components/ideas/evaluation-form';

describe('admin evaluation flow', () => {
  it('submits evaluation payload from evaluation form', async () => {
    const onEvaluate = vi.fn().mockResolvedValue({
      success: true,
      ideaId: 'idea_1',
      status: IdeaStatus.UNDER_REVIEW,
      evaluationComment: null,
      evaluatedAt: new Date('2026-02-27T01:00:00.000Z'),
    });

    render(<EvaluationForm ideaId="idea_1" currentStatus={IdeaStatus.PENDING} onEvaluate={onEvaluate} />);

    fireEvent.change(screen.getByLabelText(/next status/i), { target: { value: IdeaStatus.UNDER_REVIEW } });
    fireEvent.click(screen.getByRole('button', { name: /save evaluation/i }));

    await waitFor(() => {
      expect(onEvaluate).toHaveBeenCalledWith({
        ideaId: 'idea_1',
        nextStatus: IdeaStatus.UNDER_REVIEW,
        evaluationComment: '',
      });
    });

    await waitFor(() => {
      expect(screen.getByText(/evaluation saved/i)).toBeInTheDocument();
    });
  });

  it('renders evaluation controls for admin list rows', () => {
    render(
      <IdeaList
        ideas={[
          {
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
          },
        ]}
        emptyMessage="none"
        showAuthor
        showEvaluationControls
      />,
    );

    expect(screen.getByLabelText(/next status/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save evaluation/i })).toBeInTheDocument();
  });
});
