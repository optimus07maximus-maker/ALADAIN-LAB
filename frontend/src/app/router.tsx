import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { HomePage } from "../features/dashboard/pages/HomePage";

export function Router() {
  return (
    <BrowserRouter>
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-6 px-6 py-4">
          <Link className="font-semibold text-brand-700" to="/">
            ALADAIN LAB
          </Link>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}
