export const metadata = {
  title: "Admin Panel | Cybertricks Media",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }) {
  return <div className="min-h-screen bg-canvas text-ink">{children}</div>;
}
