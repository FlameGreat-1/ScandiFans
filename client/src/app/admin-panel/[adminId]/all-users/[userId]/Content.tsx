"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AiOutlineCamera, AiOutlineEye } from "react-icons/ai";
import { FaBirthdayCake, FaHeart, FaRegHeart } from "react-icons/fa";
import { PageLoading } from "@/utils/Loading";
import { FiAtSign, FiUser, FiVideo } from "react-icons/fi";
import ProfileImg1 from "@/assets/ProfileImg1.png";
import ProfileImg2 from "@/assets/ProfileImg2.png";
import ProfileImg3 from "@/assets/ProfileImg3.png";
import { LuRuler } from "react-icons/lu";
import { GiHairStrands } from "react-icons/gi";
import { FaEye, FaFlag, FaIdBadge } from "react-icons/fa6";

interface ContentProps {
  user: {
    _id: string;
    email: string;
    profileImg: string;
    description?: string;
    userName?: string;
    name?: string;
    identity?: string;
    age?: number;
    nationality?: string;
    eyeColor?: string;
    hairColor?: string;
    height?: string;
    lastLoginIp?: string;
    device?: string;
    lastLoginAt?: string;
    view?: number;
    react?: number;
    reactedUsers: string[];
    onlyFansInfo?: {
      video?: number | null;
      img?: number | null;
      react?: number | null;
      imgs?: string[];
      videos?: string;
    };
  } | null;
}

const Content = ({ user }: ContentProps) => {
  const [isClientReady, setIsClientReady] = useState(false);

  useEffect(() => {
    setIsClientReady(true);
  }, []);

  if (!isClientReady) {
    return <PageLoading />;
  }

  if (!user) return <p>User not found</p>;

  return (
    <div className="  text-[#fff] ">
      <div className="  ">
        <div className="  flex md:flex-row flex-col gap-10 md:gap-5 lg:gap-10 ">
          <AccountManagement user={user} />
          <AccountInformation user={user} />
        </div>
      </div>
    </div>
  );
};

export default Content;

const AccountManagement = ({ user }: ContentProps) => {
  if (!user) return null;

  return (
    <div className=" pt-[2rem] max-w-[25rem] md:mx-0 mx-auto w-full pb-[2rem] ">
      <div className="  bg-gradient-to-tr from-[#800020] via-[#000000] to-[#800020] border-2 border-[#D6BFA7] relative p-[.5rem] rounded-lg ">
        <div className=" w-full h-[22rem] md:h-[19rem] lg:h-[25rem] relative rounded-lg ">
          <Image
            src={
              user.profileImg
                ? user.profileImg
                : user.identity === "Man"
                ? ProfileImg2
                : user.identity === "Woman"
                ? ProfileImg3
                : ProfileImg1
            }
            alt="ProfileImg"
            fill
            className=" w-full h-auto object-cover rounded-lg "
          />
        </div>
      </div>

      {/* <div className=" flex items-center justify-around gap-6 "> */}
      {/* <div className=" mt-3 text-center space-y-1 ">
          <div className=" text-gray-300 ">@{user.userName}</div>
          <div className=" text-[1.3rem] ">{user.name}</div>
        </div> */}

      <div className=" flex items-center justify-center gap-4 mt-[1rem] ">
        <div className=" flex items-center gap-1 ">
          <div className=" text-[1.5rem]  ">
            <AiOutlineEye />
          </div>
          <span>{user.view || 0}</span>
        </div>
        <div className=" flex items-center gap-1 ">
          <div className={` text-[1.3rem] `}>
            <FaHeart className="text-red-500" />
          </div>
          <span>{user.react || 0}</span>
        </div>
      </div>
      {/* </div> */}

      <div>
        <OnlyFansImgs user={user} />
      </div>
      <div>
        <OnlyFansVideo user={user} />
      </div>
    </div>
  );
};

const AccountInformation = ({ user }: ContentProps) => {
  if (!user) return null;

  return (
    <div className=" pt-[2rem] pb-[2rem] md:pb-[5rem] md:pl-3 lg:pl-[2rem] lg:pr-[1.25rem] w-full ">
      <div className="  w-full space-y-6 ">
        <label htmlFor="">Biographical Info</label>
        <p className="text-gray-300 whitespace-pre-line">
          {user?.description?.split("\n").map((line, i) => (
            <span key={i}>
              {line.split(/(\*\*.*?\*\*)/g).map((part, j) => {
                if (part.startsWith("**") && part.endsWith("**")) {
                  return <b key={j}>{part.slice(2, -2)}</b>; // make bold
                }
                return <span key={j}>{part}</span>; // normal text
              })}
              <br />
            </span>
          ))}
        </p>
      </div>

      <div className=" mt-[3rem] ">
        <h3 className=" mt-[3rem] ">OnlyFans Info</h3>

        <div className=" mt-[2rem] grid grid-cols-3 gap-3  ">
          <div className=" flex flex-col items-center justify-center space-y-3 ">
            <FiVideo className=" text-[1.7rem] " />
            <div className=" bg-transparent py-2 text-center border-2 border-[#D6BFA7] rounded-full w-full ">
              {user.onlyFansInfo?.video || 0}
            </div>
          </div>
          <div className=" flex flex-col items-center justify-center space-y-3 ">
            <AiOutlineCamera className=" text-[1.7rem] " />
            <div className=" bg-transparent py-2 text-center border-2 border-[#D6BFA7] rounded-full w-full ">
              {user.onlyFansInfo?.img || 0}
            </div>
          </div>
          <div className=" flex flex-col items-center justify-center space-y-3 ">
            <FaRegHeart className=" text-[1.7rem] " />
            <div className=" bg-transparent py-2 text-center border-2 border-[#D6BFA7] rounded-full w-full ">
              {user.onlyFansInfo?.react || 0}
            </div>
          </div>
        </div>
      </div>

      <div className=" mt-[4rem] ">
        <h3 className=" text-[1.5rem] font-medium font-PlayfairDisplay ">
          Personal Information
        </h3>

        <div className=" mt-[2rem] space-y-5 ">
          <div className=" flex  border-b border-[#333333] py-3 ">
            <div className=" space-y-1 flex-1 ">
              <div className="text-sm text-gray-400 flex items-center gap-1">
                <FiAtSign className="text-gray-400" />
                OnlyFans Username
              </div>
              <p className=" text-lg ">{user.userName || "N/A"}</p>
            </div>
            <div className=" space-y-1 flex-1 ">
              <h3 className="text-sm text-gray-400 flex items-center gap-1">
                <FiUser className="text-gray-400" />
                Full Name
              </h3>
              <p className=" text-lg ">{user.name || "N/A"}</p>
            </div>
          </div>

          <div className=" flex  border-b border-[#333333] py-3 ">
            <div className=" space-y-1 flex-1 ">
              <div className="text-sm text-gray-400 flex items-center gap-1">
                <FaIdBadge className="text-gray-400" />
                Identity
              </div>
              <p className=" text-lg ">{user.identity || "N/A"}</p>
            </div>
            <div className=" space-y-1 flex-1 ">
              <h3 className="text-sm text-gray-400 flex items-center gap-1">
                <FaBirthdayCake className="text-gray-400" />
                Age
              </h3>
              <p className=" text-lg ">{user.age || "N/A"}</p>
            </div>
          </div>

          <div className=" flex  border-b border-[#333333] py-3 ">
            <div className=" space-y-1 flex-1 ">
              <div className="text-sm text-gray-400 flex items-center gap-1">
                <FaFlag className="text-gray-400" />
                Nationility
              </div>
              <p className=" text-lg ">{user.nationality || "N/A"}</p>
            </div>
            <div className=" space-y-1 flex-1 ">
              <h3 className="text-sm text-gray-400 flex items-center gap-1">
                <FaEye className="text-gray-400" />
                Eye Color
              </h3>
              <p className=" text-lg ">{user.eyeColor || "N/A"}</p>
            </div>
          </div>

          <div className=" flex  border-b border-[#333333] py-3 ">
            <div className=" space-y-1 flex-1 ">
              <div className="text-sm text-gray-400 flex items-center gap-1">
                <GiHairStrands className="text-gray-400" />
                Hair Color
              </div>
              <p className=" text-lg ">{user.hairColor || "N/A"}</p>
            </div>
            <div className=" space-y-1 flex-1 ">
              <h3 className="text-sm text-gray-400 flex items-center gap-1">
                <LuRuler className="text-gray-400" />
                Height
              </h3>
              <p className=" text-lg ">{user.height || "N/A"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const OnlyFansImgs = ({ user }: ContentProps) => {
  if (!user) return null;

  return (
    <div className="mt-[2rem]">
      <div className="grid grid-cols-2 gap-2 mt-4">
        {user?.onlyFansInfo?.imgs?.map((img, index) => (
          <div key={index} className="relative h-[10rem]">
            <div className="relative w-full h-full rounded-lg p-2">
              <Image
                loading="lazy"
                placeholder="blur"
                src={img}
                alt={`gallery-img-${index}`}
                fill
                blurDataURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxIiBoZWlnaHQ9IjEiPjxyZWN0IHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNjY2NjY2MiLz48L3N2Zz4="
                className="w-full h-full object-cover rounded-md"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const OnlyFansVideo = ({ user }: ContentProps) => {
  if (!user) return null;

  return (
    <div className="mt-5">
      {user?.onlyFansInfo?.videos && (
        <div className="relative mt-4 w-full h-[15rem]">
          <video
            src={user.onlyFansInfo.videos}
            controls
            className="w-full h-full rounded-lg object-cover"
          />
        </div>
      )}
    </div>
  );
};
