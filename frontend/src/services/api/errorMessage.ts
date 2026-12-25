import axios from "axios";

type ApiErrorResponse = {
  error?: {
    message?: string;
  };
};

export function getApiErrorMessage(error: unknown, fallback = "Une erreur inattendue est survenue."): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (error.response) {
      return error.response.data?.error?.message ?? "Le serveur a renvoyé une réponse inattendue.";
    }
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return "Le serveur API n’a pas répondu à temps. Réessayez dans quelques instants.";
    }
    return "Impossible de joindre l’API. Vérifiez l’URL, le proxy et que le backend est démarré.";
  }
  return error instanceof Error ? error.message : fallback;
}
