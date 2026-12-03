"use client";

import { useActionState, useEffect, useState } from "react";
import { createProfile } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";
import { createClient } from "@/lib/supabase/client";
import { USERNAME_RE } from "@/lib/format";
import { Check } from "@/components/icons";

function slugify(name: string) {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, ".")
    .replace(/[^a-z0-9_.]/g, "")
    .replace(/\.{2,}/g, ".")
    .replace(/^\.|\.$/g, "")
    .slice(0, 30);
}

type Availability = "idle" | "checking" | "free" | "taken" | "invalid";

export function OnboardingForm() {
  const [state, action] = useActionState(createProfile, undefined);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [touched, setTouched] = useState(false);
  // Resultado de la última consulta a la base, asociado al usuario consultado
  const [lookup, setLookup] = useState<{ username: string; taken: boolean } | null>(null);

  // Sugerir usuario a partir del nombre hasta que la persona lo edite
  const effectiveUsername = touched ? username : slugify(name);
  const isValid = USERNAME_RE.test(effectiveUsername);

  const availability: Availability = !effectiveUsername
    ? "idle"
    : !isValid
      ? "invalid"
      : lookup?.username === effectiveUsername
        ? lookup.taken
          ? "taken"
          : "free"
        : "checking";

  useEffect(() => {
    if (!isValid) return;
    const u = effectiveUsername;
    const t = setTimeout(async () => {
      const supabase = createClient();
      const { data } = await supabase.from("profiles").select("id").eq("username", u).maybeSingle();
      setLookup({ username: u, taken: Boolean(data) });
    }, 350);
    return () => clearTimeout(t);
  }, [effectiveUsername, isValid]);

  const hint: Record<Availability, { text: string; cls: string } | null> = {
    idle: null,
    checking: { text: "Buscando…", cls: "text-ink-2" },
    free: { text: "Disponible", cls: "text-mint" },
    taken: { text: "Ya está en uso", cls: "text-rose" },
    invalid: { text: "3 a 30 caracteres: letras, números, . o _", cls: "text-rose" },
  };

  return (
    <form action={action} className="mt-10 flex flex-1 flex-col">
      <div className="list-group">
        <label className="row" htmlFor="display_name">
          <span className="w-20 shrink-0 font-medium">Nombre</span>
          <input
            id="display_name"
            name="display_name"
            required
            maxLength={60}
            autoComplete="name"
            className="min-w-0 flex-1 bg-transparent py-1 outline-none placeholder:text-ink-3"
            placeholder="Sofía Martínez"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="row" htmlFor="username">
          <span className="w-20 shrink-0 font-medium">Usuario</span>
          <span className="text-ink-3">@</span>
          <input
            id="username"
            name="username"
            required
            maxLength={30}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="-ml-3 min-w-0 flex-1 bg-transparent py-1 outline-none placeholder:text-ink-3"
            placeholder="sofi.m"
            value={effectiveUsername}
            onChange={(e) => {
              setTouched(true);
              setUsername(e.target.value.toLowerCase().replace(/\s/g, ""));
            }}
          />
          {availability === "free" && <Check size={20} className="text-mint" strokeWidth={2.6} />}
        </label>
      </div>
      <p className={`mt-2 min-h-5 px-4 text-[13px] ${hint[availability]?.cls ?? ""}`}>
        {hint[availability]?.text ?? "Así te van a encontrar: wishly.app/u/usuario"}
      </p>
      {state?.error && <p className="mt-2 px-4 text-[15px] text-rose">{state.error}</p>}
      <div className="mt-auto pt-8">
        <SubmitButton className="btn-primary btn-lg w-full" pendingText="Creando…">
          Continuar
        </SubmitButton>
      </div>
    </form>
  );
}
