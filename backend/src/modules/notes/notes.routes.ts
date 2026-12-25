import express, { Router, type RequestHandler } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { createNotesController } from "./notes.controller.js";
import { notesService, type NotesServiceContract } from "./notes.service.js";
import { createNoteTagsController } from "./note-tags.controller.js";
import { noteTagsService, type NoteTagsServiceContract } from "./note-tags.service.js";
import { createNoteAttachmentsController } from "./note-attachments.controller.js";
import {
  noteAttachmentsService,
  type NoteAttachmentsServiceContract,
} from "./note-attachments.service.js";

const maxAttachmentSize = 10 * 1024 * 1024;

export function createNotesRouter(
  options: {
    authenticateMiddleware?: RequestHandler;
    service?: NotesServiceContract;
    tagsService?: NoteTagsServiceContract;
    attachmentsService?: NoteAttachmentsServiceContract;
  } = {},
) {
  const router = Router();
  const controller = createNotesController(options.service);
  const tagsController = createNoteTagsController(options.tagsService);
  const attachmentsController = createNoteAttachmentsController(options.attachmentsService);

  router.use(options.authenticateMiddleware ?? authenticate);
  router.get("/:id/attachments", attachmentsController.list);
  router.post(
    "/:id/attachments",
    express.raw({ type: "*/*", limit: maxAttachmentSize }),
    attachmentsController.create,
  );
  router.get("/:id/tags", tagsController.list);
  router.put("/:id/tags", tagsController.replace);
  router.get("/", controller.list);
  router.post("/", controller.create);
  router.get("/:id", controller.get);
  router.patch("/:id", controller.update);
  router.delete("/:id", controller.delete);

  return router;
}
