type DashboardSectionPageProps = {
  title: string;
};

export function DashboardSectionPage({ title }: DashboardSectionPageProps) {
  return (
    <section>
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Espace de travail</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
      <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <h2 className="text-lg font-semibold text-slate-900">Cette section n’est pas encore connectée</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
          Les données et actions réelles seront ajoutées avec le module correspondant de l’API.
        </p>
      </div>
    </section>
  );
}
