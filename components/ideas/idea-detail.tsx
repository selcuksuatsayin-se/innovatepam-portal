import { IDEA_CATEGORY_LABELS } from '@/lib/ideas/constants';

type IdeaDetailProps = {
  idea: {
    id: string;
    title: string;
    description: string;
    category: keyof typeof IDEA_CATEGORY_LABELS;
    status: string;
    evaluationComment: string | null;
    evaluatedAt: Date | null;
    evaluatedBy: {
      id: string;
      fullName: string;
      email: string;
      role: string;
    } | null;
    createdAt: Date;
    author: {
      fullName: string;
      email: string;
    };
    attachment: {
      id: string;
      originalFileName: string;
      mimeType: string;
      sizeBytes: number;
    } | null;
  };
  showAuthor: boolean;
};

export function IdeaDetail({ idea, showAuthor }: IdeaDetailProps) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-3 rounded-2xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{idea.title}</h1>
      <p className="text-sm text-slate-600 dark:text-slate-300">Category: {IDEA_CATEGORY_LABELS[idea.category]}</p>
      <p className="text-sm text-slate-700 dark:text-slate-200">Status: {idea.status}</p>
      <p className="text-sm text-slate-600 dark:text-slate-300">Feedback: {idea.evaluationComment ?? 'No feedback yet.'}</p>
      {idea.evaluatedAt ? (
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Last evaluated: {new Date(idea.evaluatedAt).toLocaleString()}
          {idea.evaluatedBy ? ` by ${idea.evaluatedBy.fullName}` : ''}
        </p>
      ) : null}
      <p className="text-sm text-slate-600 dark:text-slate-300">Submitted: {new Date(idea.createdAt).toLocaleString()}</p>
      {showAuthor ? <p className="text-sm text-slate-600 dark:text-slate-300">Submitter: {idea.author.fullName} ({idea.author.email})</p> : null}
      <p className="whitespace-pre-wrap text-slate-700 dark:text-slate-200">{idea.description}</p>

      {idea.attachment ? (
        <p className="text-sm text-slate-700 dark:text-slate-200">
          Attachment:{' '}
          <a className="font-medium text-indigo-700 underline decoration-indigo-300 underline-offset-4 dark:text-indigo-300 dark:decoration-indigo-500/40" href={`/api/ideas/attachments/${idea.attachment.id}`}>
            {idea.attachment.originalFileName}
          </a>{' '}
          ({Math.ceil(idea.attachment.sizeBytes / 1024)} KB)
        </p>
      ) : (
        <p className="text-sm text-slate-500 dark:text-slate-400">No attachment</p>
      )}
    </section>
  );
}
