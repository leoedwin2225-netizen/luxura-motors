import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
export const metadata: Metadata = { title: "LUXURA MOTORS | Exceptional Automobiles", description: "A considered marketplace for buying and selling premium automobiles." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body><Navbar/>{children}<Footer/></body></html>; }
