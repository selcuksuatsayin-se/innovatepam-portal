import Link from 'next/link';
import { IdeaStatus } from '@prisma/client';

import { EvaluationForm } from '@/components/ideas/evaluation-form';
import { IDEA_CATEGORY_LABELS } from '@/lib/ideas/constants';

type IdeaListProps = {
  ideas: Array<{
    id: string;
    title: string;
    category: keyof typeof IDEA_CATEGORY_LABELS;
    status: IdeaStatus;
    evaluationComment: string | null;
    evaluatedAt: Date | null;
    evaluatedBy: {
      id: string;
      fullName: string;
      email: string;
    } | null;
    createdAt: Date;
    author: {
      id?: string;
      fullName: string;
      email: string;
    };
  }>;
  emptyMessage: string;
  showAuthor?: boolean;
  showEvaluationControls?: boolean;
};

export function IdeaList({ ideas, emptyMessage, showAuthor = false, showEvaluationControls = false }: IdeaListProps) {
  if (ideas.length === 0) {
    return (
      <section className="mx-auto w-full max-w-4xl rounded border p-6">
        <p>{emptyMessage}</p>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-4xl rounded border p-6">
      <ul className="flex flex-col gap-4">
        {ideas.map((idea) => (
          <li key={idea.id} className="rounded border p-4">
            <div className="flex flex-col gap-2">
              <Link href={`/ideas/${idea.id}`} className="text-lg font-semibold underline">
                {idea.title}
              </Link>
              <p className="text-sm">Category: {IDEA_CATEGORY_LABELS[idea.category]}</p>
              <p className="text-sm">Status: {idea.status}</p>
              <p className="text-sm">Submitted: {new Date(idea.createdAt).toLocaleString()}</p>
              {showAuthor ? <p className="text-sm">Submitter: {idea.author.fullName} ({idea.author.email})</p> : null}
              <p className="text-sm">Feedback: {idea.evaluationComment ?? 'No feedback yet.'}</p>
              {idea.evaluatedAt ? (
                <p className="text-sm">
                  Last evaluated: {new Date(idea.evaluatedAt).toLocaleString()}
                  {idea.evaluatedBy ? ` by ${idea.evaluatedBy.fullName}` : ''}
                </p>
              ) : null}
              {showEvaluationControls ? <EvaluationForm ideaId={idea.id} currentStatus={idea.status} /> : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
