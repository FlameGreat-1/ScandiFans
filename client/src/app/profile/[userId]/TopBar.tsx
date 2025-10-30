import { SignOutButton } from "@/utils/Util";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { RiHome9Line } from "react-icons/ri";
import Logo from "@/assets/Logo.png";

const TopBar = () => {
  return (
    <div className=" fixed w-full left-0 top-0  z-50 bg-gradient-to-r from-[#1B0206] to-[#2C040B] ">
      <div className=" max-w-[1400px] px-3 mx-auto h-[5rem] flex items-center justify-between  ">
        <Link href={`/`} className=" text-[2rem] ">
          <Image src={Logo} alt="Logo" className=" w-[10rem] object-contain " />
        </Link>
        <div className=" flex items-center gap-2 ">
          <Link
            href={`/`}
            className=" hidden md:flex items-center gap-2 border-2 border-[#D6BFA7] text-[#D6BFA7] transition-colors duration-300 ease-in-out rounded-lg px-5 md:px-8 py-2 text-[1.1rem]  "
          >
            <RiHome9Line className=" text-[1.3rem] " />
            <span>Home</span>
          </Link>
          <Link
            href={`/`}
            className=" md:hidden flex items-center gap-2 border-2 border-[#D6BFA7] text-[#D6BFA7] transition-colors duration-300 ease-in-out rounded-full px-3 py-3 text-[1.1rem]  "
          >
            <RiHome9Line className=" text-[1.3rem] " />
          </Link>
          <SignOutButton />
        </div>
      </div>
    </div>
  );
};

export default TopBar;
