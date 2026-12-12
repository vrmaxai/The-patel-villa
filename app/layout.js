/* =====================================================================
   ROOT LAYOUT — The Patel Villa (Dwarka, Gujarat)
   Luxury AC Rooms · Family & Executive Suites · Near Dwarkadhish & Sunset Point
   ===================================================================== */

export const metadata = {
  title: "The Patel Villa | AI Review Generator",
  description:
    "Share your experience with The Patel Villa on Patel Vadi Road, near Vijay Stores & Bhadrakali Chowk, Dwarka, Gujarat — Luxury AC Rooms, Family AC Suites, passenger lift, 100% power backup, on-site parking, 24/7 reception and peaceful stay near Dwarkadhish Temple & Sunset Point.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="gu">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#f2f6fb",
        }}
      >
        {children}
      </body>
    </html>
  );
}
