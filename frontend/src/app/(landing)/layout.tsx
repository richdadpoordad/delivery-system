export const dynamic = "force-dynamic";

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-[#6675A5]">{children}</div>;
}
