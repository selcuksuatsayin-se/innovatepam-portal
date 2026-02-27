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
    return <p className="text-sm">No further transitions available.</p>;
  }

  return (
    <form className="mt-3 flex flex-col gap-2 rounded border p-3" onSubmit={handleSubmit} noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor={`next-status-${ideaId}`} className="text-sm font-medium">
          Next Status
        </label>
        <select
          id={`next-status-${ideaId}`}
          className="rounded border px-2 py-1"
          value={nextStatus}
          onChange={(event) => setNextStatus(event.target.value as Exclude<IdeaStatus, 'PENDING'>)}
        >
          {availableStatuses.map((status) => (
            <option key={status} value={status}>
              {statusLabels[status]}
            </option>
          ))}
        </select>
        {fieldErrors.nextStatus ? <p className="text-sm text-red-600">{fieldErrors.nextStatus}</p> : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`evaluation-comment-${ideaId}`} className="text-sm font-medium">
          Feedback
        </label>
        <textarea
          id={`evaluation-comment-${ideaId}`}
          className="min-h-20 rounded border px-2 py-1"
          value={evaluationComment}
          onChange={(event) => setEvaluationComment(event.target.value)}
          placeholder="Required for Accepted/Rejected"
        />
        {fieldErrors.evaluationComment ? <p className="text-sm text-red-600">{fieldErrors.evaluationComment}</p> : null}
      </div>

      {formError ? (
        <p role="alert" className="text-sm text-red-600">
          {formError}
        </p>
      ) : null}
      {successMessage ? <p className="text-sm">{successMessage}</p> : null}

      <button type="submit" className="w-fit rounded border px-3 py-1 text-sm font-medium" disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : 'Save evaluation'}
      </button>
    </form>
  );
}