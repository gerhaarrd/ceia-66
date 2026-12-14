import "./globals.css";
export const metadata = { title: "Ceia 66", description: "Organizador da ceia de Natal da tropa do 66" };
export default function RootLayout({ children }) {
  return (<html lang="pt-BR"><body>{children}</body></html>);
}
