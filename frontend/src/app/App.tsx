import { QueryProvider } from "./providers/QueryProvider";
import { Router } from "./router";

export function App() {
  return (
    <QueryProvider>
      <Router />
    </QueryProvider>
  );
}
