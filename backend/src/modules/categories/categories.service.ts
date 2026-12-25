import { getSupabaseForUser } from "../../config/supabase.js";
import { AppError } from "../../shared/errors/AppError.js";
import type {
  CategoryInput,
  CategoryRecord,
  ListCategoriesQuery,
  UpdateCategoryInput,
} from "./categories.schema.js";
import { CategoriesRepository, type CategoryListResult } from "./categories.repository.js";

export interface CategoriesServiceContract {
  list(accessToken: string, query: ListCategoriesQuery): Promise<CategoryListResult>;
  get(accessToken: string, categoryId: string): Promise<CategoryRecord>;
  create(accessToken: string, input: CategoryInput): Promise<CategoryRecord>;
  update(accessToken: string, categoryId: string, input: UpdateCategoryInput): Promise<CategoryRecord>;
  delete(accessToken: string, categoryId: string): Promise<void>;
}

export class CategoriesService implements CategoriesServiceContract {
  constructor(private readonly repository = new CategoriesRepository()) {}

  async list(accessToken: string, query: ListCategoriesQuery) {
    return this.repository.list(getSupabaseForUser(accessToken), query);
  }

  async get(accessToken: string, categoryId: string) {
    const category = await this.repository.findById(getSupabaseForUser(accessToken), categoryId);
    if (!category) throw new AppError(404, "CATEGORY_NOT_FOUND", "Category not found");
    return category;
  }

  async create(accessToken: string, input: CategoryInput) {
    return this.repository.create(getSupabaseForUser(accessToken), input);
  }

  async update(accessToken: string, categoryId: string, input: UpdateCategoryInput) {
    const category = await this.repository.update(
      getSupabaseForUser(accessToken),
      categoryId,
      input,
    );
    if (!category) throw new AppError(404, "CATEGORY_NOT_FOUND", "Category not found");
    return category;
  }

  async delete(accessToken: string, categoryId: string) {
    const deleted = await this.repository.delete(getSupabaseForUser(accessToken), categoryId);
    if (!deleted) throw new AppError(404, "CATEGORY_NOT_FOUND", "Category not found");
  }
}

export const categoriesService = new CategoriesService();
