import { getSupabaseForUser } from "../../config/supabase.js";
import { AppError } from "../../shared/errors/AppError.js";
import {
  type CollectionRecord,
  type CreateCollectionInput,
  type ListCollectionsQuery,
  type UpdateCollectionInput,
} from "./collections.schema.js";
import { CollectionsRepository, type CollectionListResult } from "./collections.repository.js";

export interface CollectionsServiceContract {
  list(accessToken: string, userId: string, query: ListCollectionsQuery): Promise<CollectionListResult>;
  get(accessToken: string, userId: string, collectionId: string): Promise<CollectionRecord>;
  create(accessToken: string, userId: string, input: CreateCollectionInput): Promise<CollectionRecord>;
  update(
    accessToken: string,
    userId: string,
    collectionId: string,
    input: UpdateCollectionInput,
  ): Promise<CollectionRecord>;
  delete(accessToken: string, userId: string, collectionId: string): Promise<void>;
}

export class CollectionsService implements CollectionsServiceContract {
  constructor(private readonly repository = new CollectionsRepository()) {}

  async list(accessToken: string, userId: string, query: ListCollectionsQuery) {
    return this.repository.list(getSupabaseForUser(accessToken), userId, query);
  }

  async get(accessToken: string, userId: string, collectionId: string) {
    const collection = await this.repository.findById(
      getSupabaseForUser(accessToken),
      userId,
      collectionId,
    );
    if (!collection) throw new AppError(404, "COLLECTION_NOT_FOUND", "Collection not found");
    return collection;
  }

  async create(accessToken: string, userId: string, input: CreateCollectionInput) {
    return this.repository.create(getSupabaseForUser(accessToken), userId, input);
  }

  async update(
    accessToken: string,
    userId: string,
    collectionId: string,
    input: UpdateCollectionInput,
  ) {
    const collection = await this.repository.update(
      getSupabaseForUser(accessToken),
      userId,
      collectionId,
      input,
    );
    if (!collection) throw new AppError(404, "COLLECTION_NOT_FOUND", "Collection not found");
    return collection;
  }

  async delete(accessToken: string, userId: string, collectionId: string) {
    const deleted = await this.repository.delete(
      getSupabaseForUser(accessToken),
      userId,
      collectionId,
    );
    if (!deleted) throw new AppError(404, "COLLECTION_NOT_FOUND", "Collection not found");
  }
}

export const collectionsService = new CollectionsService();
