import { BarChart3, Timer, Users, type LucideIcon } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  matchExact?: boolean;
}

export const DASHBOARD_NAV_ITEMS: NavItem[] = [
  { label: "Focus Timer", href: "/dashboard", icon: Timer, matchExact: true },
  { label: "Study Circles", href: "/dashboard/circles", icon: Users },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
];

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  return item.matchExact
    ? pathname === item.href
    : pathname.startsWith(item.href);
}
