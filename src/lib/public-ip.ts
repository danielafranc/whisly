import { BlockList, isIP } from "node:net";

/**
 * Anti-SSRF: ¿el servidor puede conectarse a esta IP?
 *
 * Compara bits (net.BlockList), nunca el texto de la IP: new URL() reescribe
 * "[::ffff:127.0.0.1]" como "[::ffff:7f00:1]", y un regex sobre el texto
 * dejaba pasar esa forma hasta localhost.
 *
 * - IPv4: todo menos los rangos especiales de IANA (privados, loopback,
 *   link-local con la metadata de la nube, CGNAT, documentación, multicast).
 * - IPv6: lista de permitidos. Solo unicast global (2000::/3) menos túneles y
 *   documentación. Así quedan afuera ::1, fc00::/7 (incluye la metadata de
 *   AWS en fd00:ec2::254), fe80::/10, multicast y toda forma de meter una
 *   IPv4 adentro de una IPv6: ::ffff:a.b.c.d, ::a.b.c.d, NAT64 (64:ff9b::),
 *   6to4 (2002::) y Teredo (2001::). Nadie necesita pegar un link así.
 */

type Range = [network: string, prefix: number];

const SPECIAL_IPV4: Range[] = [
  ["0.0.0.0", 8], // "esta red"
  ["10.0.0.0", 8], // privada
  ["100.64.0.0", 10], // CGNAT
  ["127.0.0.0", 8], // loopback
  ["169.254.0.0", 16], // link-local (metadata de la nube: 169.254.169.254)
  ["172.16.0.0", 12], // privada
  ["192.0.0.0", 24], // asignaciones de IETF
  ["192.0.2.0", 24], // documentación
  ["192.88.99.0", 24], // relay 6to4
  ["192.168.0.0", 16], // privada
  ["198.18.0.0", 15], // benchmarking
  ["198.51.100.0", 24], // documentación
  ["203.0.113.0", 24], // documentación
  ["224.0.0.0", 4], // multicast
  ["240.0.0.0", 4], // reservada + broadcast
];

/** Dentro de 2000::/3 pero no son destinos públicos. */
const SPECIAL_GLOBAL_IPV6: Range[] = [
  ["2001::", 23], // asignaciones de IETF (incluye Teredo, 2001::/32)
  ["2001:db8::", 32], // documentación
  ["2002::", 16], // 6to4 (lleva una IPv4 adentro)
  ["3fff::", 20], // documentación
];

function blockList(ranges: Range[], type: "ipv4" | "ipv6") {
  const list = new BlockList();
  for (const [network, prefix] of ranges) list.addSubnet(network, prefix, type);
  return list;
}

const specialIPv4 = blockList(SPECIAL_IPV4, "ipv4");
const globalUnicastIPv6 = blockList([["2000::", 3]], "ipv6");
const specialGlobalIPv6 = blockList(SPECIAL_GLOBAL_IPV6, "ipv6");

/** true solo si `ip` es una IP pública. Cualquier otra cosa (incluso texto que no es IP) da false. */
export function isPublicIP(ip: string): boolean {
  // BlockList ignora la zona ("fe80::1%eth0") y ninguna IP pública la lleva
  if (ip.includes("%")) return false;
  switch (isIP(ip)) {
    case 4:
      return !specialIPv4.check(ip, "ipv4");
    case 6:
      return globalUnicastIPv6.check(ip, "ipv6") && !specialGlobalIPv6.check(ip, "ipv6");
    default:
      return false;
  }
}
