/** Tarjeta de vidrio de login y onboarding: título + acción opcional + contenido. */
export function AuthCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="glass relative rounded-[36px] px-[18px] pt-[22px] pb-[18px]">
      <div className="flex min-h-11 items-center justify-between gap-3 px-1 pb-3">
        <h1 className="text-[30px] leading-tight font-bold tracking-[-0.025em]">{title}</h1>
        {action}
      </div>
      {children}
    </section>
  );
}
