"use client";
import Link from "next/link";

export const Footer = () => {
  return (
    <footer className="w-full md:px-12 md:pt-12 px-8 pt-8 pb-2 flex flex-col gap-8 bg-primary rounded-t-4xl text-primary-foreground">
      <div className="flex md:flex-nowrap flex-wrap md:gap-0 gap-x-8 gap-y-12 md:justify-between justify-center md:items-end">
        <div className="flex flex-col gap-2">
          <p className="text-lg font-bold">Pages</p>
          <div className="flex flex-col gap-2 font-sans text-xs">
            <Link className="hover:translate-x-1 transition-transform" href="/">
              Home
            </Link>
            <Link
              className="hover:translate-x-1 transition-transform"
              href="/booking"
            >
              Reservation
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-lg font-bold">Social Media</p>
          <div className="flex flex-col gap-2 font-sans text-xs">
            <a
              className="hover:translate-x-1 transition-transform"
              href="https://instagram.com"
            >
              Instagram
            </a>
          </div>
        </div>
        <a
          href="mailto:novushotel@gmail.com"
          className="text-xs font-sans hover:translate-x-1 transition-transform"
        >
          novushotel@gmail.com
        </a>
      </div>
      <p className="md:text-[8.5rem] text-3xl lg:text-[10.5rem] font-black text-center">
        Novus Hotel
      </p>
      <div className="flex justify-center items-center pt-2 pb-4 border-t text-xs">
        <p>© Novus Hotel 2026 · All rights reserved.</p>
      </div>
    </footer>
  );
};
