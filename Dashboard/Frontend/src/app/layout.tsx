import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AutoStrike — Dashboard",
  description: "Interface de contrôle AutoStrike",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning : le script ci-dessous ajoute la classe `dark` avant React.
    <html lang="fr" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* Applique le thème choisi avant le premier rendu, pour éviter un flash en clair. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark")`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
