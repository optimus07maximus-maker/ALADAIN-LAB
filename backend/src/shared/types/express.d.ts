import type { UserRole } from "../auth/roles.js";

declare global {
  namespace Express {
    interface Locals {
      user?: {
        id: string;
        email: string | null;
        authRole: string;
      };
      accessToken?: string;
      roles?: UserRole[];
    }
  }
}

export {};
