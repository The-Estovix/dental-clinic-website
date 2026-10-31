import {
  CalendarCheck,
  Eye,
  Image as ImageIcon,
  LayoutDashboard,
  type LucideIcon,
  MapPin,
  MessageSquare,
  PanelsTopLeft,
  Settings,
  Smile,
  Star,
  Stethoscope,
  Users,
} from "lucide-react";

export const DASHBOARD_NAV: readonly {
  href: string;
  label: string;
  icon: LucideIcon;
}[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  {
    href: "/dashboard/appointments",
    label: "Appointments",
    icon: CalendarCheck,
  },
  { href: "/dashboard/enquiries", label: "Enquiries", icon: MessageSquare },
  {
    href: "/dashboard/website-content",
    label: "Website content",
    icon: PanelsTopLeft,
  },
  { href: "/dashboard/branches", label: "Branches", icon: MapPin },
  { href: "/dashboard/services", label: "Treatments", icon: Smile },
  { href: "/dashboard/doctors", label: "Doctors", icon: Stethoscope },
  { href: "/dashboard/staff", label: "Staff", icon: Users },
  { href: "/dashboard/gallery", label: "Gallery", icon: ImageIcon },
  { href: "/dashboard/testimonials", label: "Testimonials", icon: Star },
  { href: "/dashboard/preview", label: "Preview", icon: Eye },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];
