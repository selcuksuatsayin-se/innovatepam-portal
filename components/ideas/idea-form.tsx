'use client';

import { IdeaCategory } from '@prisma/client';
import { FormEvent, useState } from 'react';

import { submitIdea, type SubmitIdeaResult } from '@/app/actions/ideas';
import { IDEA_CATEGORIES, IDEA_CATEGORY_LABELS } from '@/lib/ideas/constants';

type IdeaFormProps = {
  onSubmit?: (payload: {
    title: string;
    description: string;
    category: IdeaCategory;
    attachment?: File | null;
  }) => Promise<SubmitIdeaResult>;
};

export function IdeaForm({ onSubmit }: IdeaFormProps) {
  const submitAction = onSubmit ?? submitIdea;
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IdeaCategory>(IdeaCategory.PROCESS_IMPROVEMENT);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setFormError('');
    setFieldErrors({});
    setSuccess('');

    const result = await submitAction({
      title,
      description,
      category,
      attachment,
    });

    if (!result.success) {
      setFormError(result.formError ?? 'Unable to submit idea.');
      setFieldErrors(result.fieldErrors ?? {});
      setIsSubmitting(false);
      return;
    }

    setSuccess('Idea submitted successfully with Pending status.');
    setTitle('');
    setDescription('');
    setCategory(IdeaCategory.PROCESS_IMPROVEMENT);
    setAttachment(null);
    setIsSubmitting(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-2xl flex-col gap-4 rounded-2xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70"
      noValidate
    >
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Submit Idea</h1>

      <div className="flex flex-col gap-1">
        <label htmlFor="title" className="font-medium text-slate-700 dark:text-slate-200">
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          className="rounded-lg border border-slate-300/70 bg-white/90 px-3 py-2 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
        {fieldErrors.title ? <p className="text-sm text-red-500">{fieldErrors.title}</p> : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="font-medium text-slate-700 dark:text-slate-200">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          className="min-h-32 rounded-lg border border-slate-300/70 bg-white/90 px-3 py-2 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          required
        />
        {fieldErrors.description ? <p className="text-sm text-red-500">{fieldErrors.description}</p> : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="category" className="font-medium text-slate-700 dark:text-slate-200">
          Category
        </label>
        <select
          id="category"
          name="category"
          className="rounded-lg border border-slate-300/70 bg-white/90 px-3 py-2 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100"
          value={category}
          onChange={(event) => setCategory(event.target.value as IdeaCategory)}
        >
          {IDEA_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {IDEA_CATEGORY_LABELS[item]}
            </option>
          ))}
        </select>
        {fieldErrors.category ? <p className="text-sm text-red-500">{fieldErrors.category}</p> : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="attachment" className="font-medium text-slate-700 dark:text-slate-200">
          Attachment (optional)
        </label>
        <input
          id="attachment"
          name="attachment"
          type="file"
          accept=".pdf,.docx,.png,.jpg,.jpeg"
          className="rounded-lg border border-slate-300/70 bg-white/90 px-3 py-2 text-slate-700 outline-none transition file:mr-3 file:rounded-md file:border-0 file:bg-indigo-100 file:px-3 file:py-1.5 file:text-indigo-700 file:hover:bg-indigo-200 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-200 dark:file:bg-indigo-500/20 dark:file:text-indigo-200 dark:file:hover:bg-indigo-500/30"
          onChange={(event) => setAttachment(event.target.files?.[0] ?? null)}
        />
        {fieldErrors.attachment ? <p className="text-sm text-red-500">{fieldErrors.attachment}</p> : null}
      </div>

      {formError ? (
        <p role="alert" className="text-sm text-red-500">
          {formError}
        </p>
      ) : null}

      {success ? (
        <p className="text-sm text-emerald-600 dark:text-emerald-400" aria-live="polite">
          {success}
        </p>
      ) : null}

      <button
        type="submit"
        className="rounded-lg border border-indigo-200 bg-indigo-600 px-4 py-2 font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-70 dark:border-indigo-400/30 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Submitting...' : 'Submit idea'}
      </button>
    </form>
  );
}
