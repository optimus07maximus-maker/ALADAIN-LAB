import { QueryProvider } from "./providers/QueryProvider";
import { AuthProvider } from "./providers/AuthProvider";
import { Router } from "./router";

export function App() {
  return (
    <AuthProvider>
      <QueryProvider>
        <Router />
      </QueryProvider>
    </AuthProvider>
  );
}
