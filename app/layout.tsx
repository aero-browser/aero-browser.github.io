import "./globals.css";

export const metadata = {
  title: "aero. — the internet is finally yours",
  description: "Join the Aero public beta waitlist. A browser made for macOS.",
  applicationName: "Aero",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
