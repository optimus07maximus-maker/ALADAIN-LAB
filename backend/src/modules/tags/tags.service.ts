import { getSupabaseForUser } from "../../config/supabase.js";
import { AppError } from "../../shared/errors/AppError.js";
import {
  type CreateTagInput,
  type ListTagsQuery,
  type TagRecord,
} from "./tags.schema.js";
import { TagsRepository, type TagListResult } from "./tags.repository.js";

export interface TagsServiceContract {
  list(accessToken: string, userId: string, query: ListTagsQuery): Promise<TagListResult>;
  get(accessToken: string, userId: string, tagId: string): Promise<TagRecord>;
  create(accessToken: string, userId: string, input: CreateTagInput): Promise<TagRecord>;
  update(
    accessToken: string,
    userId: string,
    tagId: string,
    input: CreateTagInput,
  ): Promise<TagRecord>;
  delete(accessToken: string, userId: string, tagId: string): Promise<void>;
}

export class TagsService implements TagsServiceContract {
  constructor(private readonly repository = new TagsRepository()) {}

  async list(accessToken: string, userId: string, query: ListTagsQuery) {
    return this.repository.list(getSupabaseForUser(accessToken), userId, query);
  }

  async get(accessToken: string, userId: string, tagId: string) {
    const tag = await this.repository.findById(getSupabaseForUser(accessToken), userId, tagId);
    if (!tag) throw new AppError(404, "TAG_NOT_FOUND", "Tag not found");
    return tag;
  }

  async create(accessToken: string, userId: string, input: CreateTagInput) {
    return this.repository.create(getSupabaseForUser(accessToken), userId, input);
  }

  async update(accessToken: string, userId: string, tagId: string, input: CreateTagInput) {
    const tag = await this.repository.update(
      getSupabaseForUser(accessToken),
      userId,
      tagId,
      input,
    );
    if (!tag) throw new AppError(404, "TAG_NOT_FOUND", "Tag not found");
    return tag;
  }

  async delete(accessToken: string, userId: string, tagId: string) {
    const deleted = await this.repository.delete(getSupabaseForUser(accessToken), userId, tagId);
    if (!deleted) throw new AppError(404, "TAG_NOT_FOUND", "Tag not found");
  }
}

export const tagsService = new TagsService();
