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
      <section className="mx-auto w-full max-w-4xl rounded-2xl border border-slate-200/70 bg-white/75 p-6 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70">
        <p className="text-slate-600 dark:text-slate-300">{emptyMessage}</p>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-4xl rounded-2xl border border-slate-200/70 bg-white/75 p-6 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70">
      <ul className="flex flex-col gap-4">
        {ideas.map((idea) => (
          <li key={idea.id} className="rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex flex-col gap-2">
              <Link href={`/ideas/${idea.id}`} className="text-lg font-semibold text-indigo-700 underline decoration-indigo-300 underline-offset-4 dark:text-indigo-300 dark:decoration-indigo-500/40">
                {idea.title}
              </Link>
              <p className="text-sm text-slate-600 dark:text-slate-300">Category: {IDEA_CATEGORY_LABELS[idea.category]}</p>
              <p className="text-sm text-slate-700 dark:text-slate-200">Status: {idea.status}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">Submitted: {new Date(idea.createdAt).toLocaleString()}</p>
              {showAuthor ? <p className="text-sm text-slate-600 dark:text-slate-300">Submitter: {idea.author.fullName} ({idea.author.email})</p> : null}
              <p className="text-sm text-slate-600 dark:text-slate-300">Feedback: {idea.evaluationComment ?? 'No feedback yet.'}</p>
              {idea.evaluatedAt ? (
                <p className="text-sm text-slate-600 dark:text-slate-300">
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
