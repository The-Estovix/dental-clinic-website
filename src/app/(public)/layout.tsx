// Public website shell. The navbar and footer arrive with the homepage in Phase 1.
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
