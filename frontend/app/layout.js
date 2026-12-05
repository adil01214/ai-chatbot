import "./globals.css";

export const metadata = {
  title: "Nova — your AI companion",
  description: "A thoughtful space to explore ideas, solve problems, and get things done.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
