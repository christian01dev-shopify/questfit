import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"QuestFit — Train. Level up. Repeat.",description:"A fitness RPG that turns every workout into progress."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
