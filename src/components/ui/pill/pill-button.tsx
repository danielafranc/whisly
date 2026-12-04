import { PillContent } from "./pill-content";
import { pillClassName, type PillStyleProps } from "./pill-styles";

type PillButtonProps = PillStyleProps & React.ButtonHTMLAttributes<HTMLButtonElement>;

/** Botón en forma de píldora (acción). Para navegar usá PillLink. */
export function PillButton({
  variant,
  size,
  orb,
  orbPosition,
  icon,
  block,
  className,
  type = "button",
  children,
  ...rest
}: PillButtonProps) {
  return (
    <button
      type={type}
      className={pillClassName({ variant, size, orb, orbPosition, block, className })}
      {...rest}
    >
      <PillContent orb={orb} orbPosition={orbPosition} icon={icon} size={size}>
        {children}
      </PillContent>
    </button>
  );
}
