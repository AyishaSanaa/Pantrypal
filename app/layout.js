
import "./globals.css";
import { PantryProvider } from "../context/PantryContext";

export const metadata = {
  title: "PantryPal | Smart Pantry Manager",
  description: "Manage your food, reduce waste and discover recipes.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <PantryProvider>{children}</PantryProvider>
      </body>
    </html>
  );
}
