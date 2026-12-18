import { BlockList, isIP } from "node:net";

// Compares bits, never IP text: new URL() rewrites [::ffff:127.0.0.1] as [::ffff:7f00:1].

type Range = [network: string, prefix: number];

const SPECIAL_IPV4: Range[] = [
  ["0.0.0.0", 8], // "this network"
  ["10.0.0.0", 8], // private
  ["100.64.0.0", 10], // CGNAT
  ["127.0.0.0", 8], // loopback
  ["169.254.0.0", 16], // link-local (cloud metadata: 169.254.169.254)
  ["172.16.0.0", 12], // private
  ["192.0.0.0", 24], // IETF assignments
  ["192.0.2.0", 24], // documentation
  ["192.88.99.0", 24], // 6to4 relay
  ["192.168.0.0", 16], // private
  ["198.18.0.0", 15], // benchmarking
  ["198.51.100.0", 24], // documentation
  ["203.0.113.0", 24], // documentation
  ["224.0.0.0", 4], // multicast
  ["240.0.0.0", 4], // reserved + broadcast
];

const SPECIAL_GLOBAL_IPV6: Range[] = [
  ["2001::", 23], // IETF assignments (includes Teredo, 2001::/32)
  ["2001:db8::", 32], // documentation
  ["2002::", 16], // 6to4 (embeds an IPv4)
  ["3fff::", 20], // documentation
];

function blockList(ranges: Range[], type: "ipv4" | "ipv6") {
  const list = new BlockList();
  for (const [network, prefix] of ranges) list.addSubnet(network, prefix, type);
  return list;
}

const specialIPv4 = blockList(SPECIAL_IPV4, "ipv4");
const globalUnicastIPv6 = blockList([["2000::", 3]], "ipv6");
const specialGlobalIPv6 = blockList(SPECIAL_GLOBAL_IPV6, "ipv6");

export function isPublicIP(ip: string): boolean {
  // BlockList ignores the zone ("fe80::1%eth0"), and no public IP has one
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
