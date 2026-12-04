import { cn } from "@/lib/cn";

/** Mensaje de error de un formulario. Se anuncia a lectores de pantalla. */
export function FormError({ message, className }: { message?: string | null; className?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className={cn("px-2 text-[15px] text-danger", className)}>
      {message}
    </p>
  );
}
