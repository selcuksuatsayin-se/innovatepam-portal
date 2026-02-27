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
    <form onSubmit={handleSubmit} className="mx-auto flex w-full max-w-2xl flex-col gap-4 rounded border p-6" noValidate>
      <h1 className="text-2xl font-semibold">Submit Idea</h1>

      <div className="flex flex-col gap-1">
        <label htmlFor="title" className="font-medium">
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          className="rounded border px-3 py-2"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
        {fieldErrors.title ? <p className="text-sm text-red-600">{fieldErrors.title}</p> : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="font-medium">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          className="min-h-32 rounded border px-3 py-2"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          required
        />
        {fieldErrors.description ? <p className="text-sm text-red-600">{fieldErrors.description}</p> : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="category" className="font-medium">
          Category
        </label>
        <select
          id="category"
          name="category"
          className="rounded border px-3 py-2"
          value={category}
          onChange={(event) => setCategory(event.target.value as IdeaCategory)}
        >
          {IDEA_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {IDEA_CATEGORY_LABELS[item]}
            </option>
          ))}
        </select>
        {fieldErrors.category ? <p className="text-sm text-red-600">{fieldErrors.category}</p> : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="attachment" className="font-medium">
          Attachment (optional)
        </label>
        <input
          id="attachment"
          name="attachment"
          type="file"
          accept=".pdf,.docx,.png,.jpg,.jpeg"
          className="rounded border px-3 py-2"
          onChange={(event) => setAttachment(event.target.files?.[0] ?? null)}
        />
        {fieldErrors.attachment ? <p className="text-sm text-red-600">{fieldErrors.attachment}</p> : null}
      </div>

      {formError ? (
        <p role="alert" className="text-sm text-red-600">
          {formError}
        </p>
      ) : null}

      {success ? (
        <p className="text-sm" aria-live="polite">
          {success}
        </p>
      ) : null}

      <button type="submit" className="rounded border px-4 py-2 font-medium" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting...' : 'Submit idea'}
      </button>
    </form>
  );
}
