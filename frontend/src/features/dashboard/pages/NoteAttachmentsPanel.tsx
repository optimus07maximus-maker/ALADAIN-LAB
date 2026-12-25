import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Paperclip, Upload } from "lucide-react";
import { getNoteAttachments, uploadNoteAttachment } from "../../../services/api/endpoints";
import { getApiErrorMessage } from "../../../services/api/errorMessage";

const acceptedFileTypes = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".pdf",
  ".txt",
  ".doc",
  ".docx",
].join(",");

function formatFileSize(size: number): string {
  return size < 1024 * 1024
    ? `${Math.max(1, Math.round(size / 1024))} Ko`
    : `${(size / (1024 * 1024)).toFixed(1)} Mo`;
}

export function NoteAttachmentsPanel({ noteId }: { noteId: string }) {
  const queryClient = useQueryClient();
  const attachmentsQuery = useQuery({
    queryKey: ["note-attachments", noteId],
    queryFn: () => getNoteAttachments(noteId),
  });
  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadNoteAttachment(noteId, file),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["note-attachments", noteId] });
    },
  });

  return (
    <fieldset className="rounded-lg border border-slate-200 p-3">
      <legend className="px-1 text-sm font-medium text-slate-700">Fichiers et images</legend>
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
        <Upload aria-hidden="true" size={16} />
        {uploadMutation.isPending ? "Téléversement…" : "Ajouter un fichier"}
        <input
          accept={acceptedFileTypes}
          className="sr-only"
          disabled={uploadMutation.isPending}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) uploadMutation.mutate(file);
          }}
          type="file"
        />
      </label>
      <p className="mt-2 text-xs text-slate-500">
        Images JPEG, PNG, WebP et fichiers PDF, TXT, DOC ou DOCX. Taille maximale : 10 Mo.
      </p>

      {uploadMutation.isSuccess && (
        <p className="mt-2 text-sm text-emerald-700" role="status">Fichier téléversé.</p>
      )}
      {uploadMutation.error && (
        <p className="mt-2 text-sm text-red-700" role="alert">
          {getApiErrorMessage(uploadMutation.error)}
        </p>
      )}
      {attachmentsQuery.isPending && (
        <p className="mt-3 text-sm text-slate-500" role="status">Chargement des fichiers…</p>
      )}
      {attachmentsQuery.isError && (
        <p className="mt-3 text-sm text-red-700" role="alert">
          {getApiErrorMessage(attachmentsQuery.error)}
        </p>
      )}
      {attachmentsQuery.data && attachmentsQuery.data.length > 0 && (
        <ul className="mt-3 divide-y divide-slate-100">
          {attachmentsQuery.data.map((attachment) => (
            <li className="flex items-center justify-between gap-3 py-2" key={attachment.id}>
              <span className="flex min-w-0 items-center gap-2 text-sm text-slate-700">
                {attachment.mime_type.startsWith("image/") ? (
                  <img
                    alt=""
                    className="h-10 w-10 rounded object-cover"
                    src={attachment.signed_url}
                  />
                ) : (
                  <Paperclip aria-hidden="true" className="shrink-0 text-slate-400" size={16} />
                )}
                <span className="min-w-0">
                  <span className="block truncate">{attachment.file_name}</span>
                  <span className="block text-xs text-slate-500">{formatFileSize(attachment.file_size)}</span>
                </span>
              </span>
              <a
                aria-label={`Télécharger ${attachment.file_name}`}
                className="shrink-0 rounded p-2 text-brand-700 hover:bg-slate-100"
                href={attachment.signed_url}
                rel="noreferrer"
                target="_blank"
              >
                <Download aria-hidden="true" size={16} />
              </a>
            </li>
          ))}
        </ul>
      )}
      {attachmentsQuery.data?.length === 0 && (
        <p className="mt-3 text-sm text-slate-500">Aucun fichier ajouté à cette note.</p>
      )}
    </fieldset>
  );
}
