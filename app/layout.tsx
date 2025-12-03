import React from "react";
import "./globals.css";

export const metadata = {
  title: "CodeDojo - AI Code Trainer",
  description: "A personal AI-powered code training ground.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
        <link
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
          rel="stylesheet"
        />
        <style>{`
          body {
            background-color: #0f172a;
            color: #e2e8f0;
          }
          ::-webkit-scrollbar {
            width: 8px;
            height: 8px;
          }
          ::-webkit-scrollbar-track {
            background: #1e293b;
          }
          ::-webkit-scrollbar-thumb {
            background: #475569;
            border-radius: 4px;
          }
          ::-webkit-scrollbar-thumb:hover {
            background: #64748b;
          }
        `}</style>
      </head>
      <body>{children}</body>
    </html>
  );
}