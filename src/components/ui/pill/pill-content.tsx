import { Orb } from "../orb";
import { ORB_SIZE, type PillStyleProps } from "./pill-styles";

/** Contenido de una píldora: texto + orbe (inicio/fin) o ícono simple. */
export function PillContent({
  orb,
  orbPosition = "end",
  icon,
  size = "md",
  children,
}: Pick<PillStyleProps, "orb" | "orbPosition" | "icon" | "size"> & { children: React.ReactNode }) {
  const orbNode = orb ? <Orb size={ORB_SIZE[size]}>{orb}</Orb> : null;
  return (
    <>
      {orbPosition === "start" && orbNode}
      {icon}
      <span className="truncate">{children}</span>
      {orbPosition === "end" && orbNode}
    </>
  );
}
