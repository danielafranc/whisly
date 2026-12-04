import Link from "next/link";
import { PillContent } from "./pill-content";
import { pillClassName, type PillStyleProps } from "./pill-styles";

type PillLinkProps = PillStyleProps & React.ComponentProps<typeof Link>;

/** Link con forma de píldora (navegación). Para acciones usá PillButton. */
export function PillLink({ variant, size, orb, orbPosition, icon, block, className, children, ...rest }: PillLinkProps) {
  return (
    <Link className={pillClassName({ variant, size, orb, orbPosition, block, className })} {...rest}>
      <PillContent orb={orb} orbPosition={orbPosition} icon={icon} size={size}>
        {children}
      </PillContent>
    </Link>
  );
}
