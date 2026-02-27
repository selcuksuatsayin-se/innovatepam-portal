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
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-3 rounded border p-6">
      <h1 className="text-2xl font-semibold">{idea.title}</h1>
      <p className="text-sm">Category: {IDEA_CATEGORY_LABELS[idea.category]}</p>
      <p className="text-sm">Status: {idea.status}</p>
      <p className="text-sm">Feedback: {idea.evaluationComment ?? 'No feedback yet.'}</p>
      {idea.evaluatedAt ? (
        <p className="text-sm">
          Last evaluated: {new Date(idea.evaluatedAt).toLocaleString()}
          {idea.evaluatedBy ? ` by ${idea.evaluatedBy.fullName}` : ''}
        </p>
      ) : null}
      <p className="text-sm">Submitted: {new Date(idea.createdAt).toLocaleString()}</p>
      {showAuthor ? <p className="text-sm">Submitter: {idea.author.fullName} ({idea.author.email})</p> : null}
      <p className="whitespace-pre-wrap">{idea.description}</p>

      {idea.attachment ? (
        <p className="text-sm">
          Attachment:{' '}
          <a className="underline" href={`/api/ideas/attachments/${idea.attachment.id}`}>
            {idea.attachment.originalFileName}
          </a>{' '}
          ({Math.ceil(idea.attachment.sizeBytes / 1024)} KB)
        </p>
      ) : (
        <p className="text-sm">No attachment</p>
      )}
    </section>
  );
}
