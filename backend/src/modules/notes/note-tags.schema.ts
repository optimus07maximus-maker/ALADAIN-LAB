import { z } from "zod";
import { tagRecordSchema, replaceNoteTagsSchema } from "../tags/tags.schema.js";

export const noteIdSchema = z.uuid();
export const noteTagsInputSchema = replaceNoteTagsSchema;
export const noteTagsResultSchema = tagRecordSchema.array();

export type NoteTagsInput = z.infer<typeof noteTagsInputSchema>;
