'use client';

import { IdeaStatus } from '@prisma/client';
import { FormEvent, useMemo, useState } from 'react';

import { evaluateIdea, type EvaluateIdeaResult } from '@/app/actions/ideas';
import { IDEA_STATUS_TRANSITIONS } from '@/lib/ideas/constants';

type EvaluationFormProps = {
  ideaId: string;
  currentStatus: IdeaStatus;
  onEvaluate?: (payload: { ideaId: string; nextStatus: Exclude<IdeaStatus, 'PENDING'>; evaluationComment?: string }) => Promise<EvaluateIdeaResult>;
};

const statusLabels: Record<Exclude<IdeaStatus, 'PENDING'>, string> = {
  UNDER_REVIEW: 'Under Review',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
};

export function EvaluationForm({ ideaId, currentStatus, onEvaluate }: EvaluationFormProps) {
  const evaluateAction = onEvaluate ?? evaluateIdea;
  const availableStatuses = useMemo(
    () => IDEA_STATUS_TRANSITIONS[currentStatus].filter((status): status is Exclude<IdeaStatus, 'PENDING'> => status !== IdeaStatus.PENDING),
    [currentStatus],
  );
  const [nextStatus, setNextStatus] = useState<Exclude<IdeaStatus, 'PENDING'> | ''>(availableStatuses[0] ?? '');
  const [evaluationComment, setEvaluationComment] = useState('');
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!nextStatus) {
      return;
    }

    setIsSubmitting(true);
    setFormError('');
    setFieldErrors({});
    setSuccessMessage('');

    const result = await evaluateAction({
      ideaId,
      nextStatus,
      evaluationComment,
    });

    if (!result.success) {
      setFormError(result.formError ?? 'Unable to save evaluation.');
      setFieldErrors(result.fieldErrors ?? {});
      setIsSubmitting(false);
      return;
    }

    setSuccessMessage('Evaluation saved.');
    setIsSubmitting(false);
  }

  if (availableStatuses.length === 0) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">No further transitions available.</p>;
  }

  return (
    <form
      className="mt-3 flex flex-col gap-2 rounded-xl border border-slate-200 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900/70"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="flex flex-col gap-1">
        <label htmlFor={`next-status-${ideaId}`} className="text-sm font-medium text-slate-700 dark:text-slate-200">
          Next Status
        </label>
        <select
          id={`next-status-${ideaId}`}
          className="rounded-lg border border-slate-300/70 bg-white/90 px-2 py-1 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100"
          value={nextStatus}
          onChange={(event) => setNextStatus(event.target.value as Exclude<IdeaStatus, 'PENDING'>)}
        >
          {availableStatuses.map((status) => (
            <option key={status} value={status}>
              {statusLabels[status]}
            </option>
          ))}
        </select>
        {fieldErrors.nextStatus ? <p className="text-sm text-red-500">{fieldErrors.nextStatus}</p> : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`evaluation-comment-${ideaId}`} className="text-sm font-medium text-slate-700 dark:text-slate-200">
          Feedback
        </label>
        <textarea
          id={`evaluation-comment-${ideaId}`}
          className="min-h-20 rounded-lg border border-slate-300/70 bg-white/90 px-2 py-1 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100"
          value={evaluationComment}
          onChange={(event) => setEvaluationComment(event.target.value)}
          placeholder="Required for Accepted/Rejected"
        />
        {fieldErrors.evaluationComment ? <p className="text-sm text-red-500">{fieldErrors.evaluationComment}</p> : null}
      </div>

      {formError ? (
        <p role="alert" className="text-sm text-red-500">
          {formError}
        </p>
      ) : null}
      {successMessage ? <p className="text-sm text-emerald-600 dark:text-emerald-400">{successMessage}</p> : null}

      <button
        type="submit"
        className="w-fit rounded-lg border border-indigo-200 bg-indigo-600 px-3 py-1 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-70 dark:border-indigo-400/30 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Saving...' : 'Save evaluation'}
      </button>
    </form>
  );
}