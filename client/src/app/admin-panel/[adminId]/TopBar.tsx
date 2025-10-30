"use client";

import { SignOutButton } from "@/utils/Util";
// import Image, { StaticImageData } from "next/image";
import React from "react";
import { useData } from "@/context/Context";
import ProfileImg1 from "@/assets/ProfileImg1.png";
import ProfileImg2 from "@/assets/ProfileImg2.png";
import ProfileImg3 from "@/assets/ProfileImg3.png";
import Image from "next/image";
import Link from "next/link";
import Logo from "@/assets/Logo.png";

const TopBar = () => {
  const { userData } = useData();

  return (
    <div className=" border-b border-[#524a41] fixed w-full left-0 top-0  z-50 bg-gradient-to-r from-[#1B0206] to-[#2C040B] h-[5rem] flex items-center ">
      <div className=" w-full text-[#fff] flex items-center justify-between px-3 md:px-[1rem]  ">
        <Link href={`/`} className=" text-[2rem] flex items-center ">
          <Image
            src={Logo}
            alt="Logo"
            className=" w-[11rem] object-contain "
          />
        </Link>

        <div className=" flex items-center gap-3 md:gap-5 lg:pr-[1rem] ">
          <SignOutButton /> 

          <div className=" w-[2px] h-[3rem] bg-[#D6BFA7] "></div>

          <div className=" flex items-center gap-2 ">
            <div className=" p-1 bg-[#D6BFA7]/80 rounded-full ">
              <div className=" relative w-[2.7rem] md:w-[3rem] h-[2.7rem] md:h-[3rem] rounded-full overflow-hidden ">
                <Image
                  src={
                    typeof userData.profileImg === "string" &&
                    userData.profileImg
                      ? userData.profileImg
                      : userData.identity === "Man"
                      ? ProfileImg2
                      : userData.identity === "Woman"
                      ? ProfileImg3
                      : ProfileImg1
                  }
                  alt="Profile Image"
                  fill
                  className="object-fill rounded-full"
                />
              </div>
            </div>
            
            <div className=" text-[#D6BFA7] md:flex hidden ">{userData.userName}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopBar;
