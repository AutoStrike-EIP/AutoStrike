import type { Metadata } from "next";
import { LocaleProvider } from "@/i18n/locale-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "AutoStrike — Dashboard",
  description: "Interface de contrôle AutoStrike",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning : le script ci-dessous pose la classe `dark` et la langue avant React.
    <html lang="fr" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* Thème et langue choisis appliqués avant le premier rendu (pas de flash). Langue par défaut : celle du navigateur. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `var d=document.documentElement;if(localStorage.getItem("theme")==="dark")d.classList.add("dark");d.lang=localStorage.getItem("locale")||(navigator.language.startsWith("fr")?"fr":"en")`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
