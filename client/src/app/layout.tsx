import type { Metadata } from "next";
import "./globals.css";
import { FormProvider } from "@/context/Context";



export const metadata: Metadata = {
  title: "Scandifans - Promote Your OnlyFans & Grow Your Subscribers",
  description: "Join Scandifans to boost your OnlyFans profile. Get discovered, grow your audience, and turn followers into paying subscribers. Start promoting today!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // font-Inter
    <html lang="en" className=" bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] w-full h-full overflow-x-hidden ">
      <body className={` font-Lato `}>
        <FormProvider >
        {children}
        </FormProvider>
      </body>
    </html>
  );
}
