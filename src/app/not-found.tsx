import Link from "next/link";
import { Bow } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center px-6 py-20 text-center">
      <Bow className="h-16 w-16 opacity-70" />
      <h1 className="serif-soft mt-5 text-[36px] leading-tight font-semibold">No encontramos esto</h1>
      <p className="mt-2 text-ink-2">Puede que el link esté mal copiado o que la lista ya no sea pública.</p>
      <Link href="/" className="btn-primary btn-lg mt-8">
        Ir al inicio
      </Link>
    </main>
  );
}
