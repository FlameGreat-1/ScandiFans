"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { RiArrowGoBackLine, RiHome9Line } from "react-icons/ri";
import Image from "next/image";
import { AiOutlineCamera, AiOutlineEye } from "react-icons/ai";
import { FaBirthdayCake, FaRegHeart } from "react-icons/fa";
import { SignOutButton } from "@/utils/Util";
import { PageLoading } from "@/utils/Loading";
import { FiAtSign, FiUser, FiVideo } from "react-icons/fi";
import Logo from "@/assets/Logo.png";
import KissIcon from "@/assets/KissIcon.png";
import { useData } from "@/context/Context";
import ProfileImg1 from "@/assets/ProfileImg1.png";
import ProfileImg2 from "@/assets/ProfileImg2.png";
import ProfileImg3 from "@/assets/ProfileImg3.png";
import { FaEye, FaFlag, FaIdBadge } from "react-icons/fa6";
import { GiHairStrands } from "react-icons/gi";
import { LuRuler } from "react-icons/lu";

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
    onlyFansVisitonCount?: number;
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
  getUser?: () => Promise<void>;
}

const Content = ({ user, getUser }: ContentProps) => {
  const { userData } = useData();
  const [isClientReady, setIsClientReady] = useState(false);

  useEffect(() => {
    setIsClientReady(true);
  }, []);

  if (!isClientReady) {
    return <PageLoading />;
  }

  if (!user) return <p>User not found</p>;

  return (
    <div className=" bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] min-h-screen h-full text-[#fff] ">
      <div className=" max-w-[1400px] mx-auto h-full px-3 ">
        <div className=" fixed bg-gradient-to-r from-[#1B0206] to-[#2C040B] left-0 top-0 w-full border-b border-[#353535] z-50 ">
          <div className=" max-w-[1400px] px-3 mx-auto h-[5rem] flex items-center justify-between  ">
            <Link href={`/`} className=" text-[2rem] ">
              <Image
                src={Logo}
                alt="Logo"
                className=" w-[10rem] object-contain "
              />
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
                className=" md:hidden flex items-center gap-2 border-2 border-[#D6BFA7] text-[#D6BFA7]  transition-colors duration-300 ease-in-out rounded-full px-3 py-3 text-[1.1rem]  "
              >
                <RiHome9Line className=" text-[1.3rem] " />
              </Link>
              {userData._id && userData.email && <SignOutButton />}
            </div>
          </div>
        </div>

        <Link
          href={`/`}
          className=" pt-[6rem] flex items-center gap-1 text-[#D6BFA7]  "
        >
          <RiArrowGoBackLine />
          <span>Back</span>
        </Link>

        <div className="  flex md:flex-row flex-col gap-5 lg:gap-10 border-[#353535]  min-h-[100vh]">
          <AccountManagement user={user} />
          <AccountInformation user={user} getUser={getUser} />
        </div>
      </div>
    </div>
  );
};

export default Content;

const AccountManagement = ({ user }: ContentProps) => {
  // const { userData } = useData();

  // const incrementProfileReact = async (): Promise<void> => {

  //   const userId = user?._id;

  //   if (!userId) {
  //     console.error("No userId provided");
  //     return;
  //   }

  //   try {
  //     const res = await fetch(
  //       `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/${userData._id}/increment-profile-react/${userId}`,
  //       {
  //         method: "PUT",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //       }
  //     );

  //     const data: { success?: boolean; message?: string } = await res.json();

  //     if (res.ok) {
  //       console.log("Profile react incremented");
  //     } else {
  //       console.error(
  //         "Failed to increment profile react:",
  //         data.message || "Unknown error"
  //       );
  //     }
  //   } catch (error) {
  //     console.error("React increment error:", error);
  //   }
  // };

  // console.log(user);

  if (!user) return null;
  // bg-gradient-to-tr from-[#800020] via-[#000000] to-[#800020] border-2 border-[#D6BFA7]

  return (
    <div className=" pt-[1.5rem] w-full md:max-w-[20rem] lg:max-w-[23rem] border-[#353535] md:pb-[1rem] lg:pb-[2rem] ">
      <div className="  relative p-[.5rem] rounded-lg ">
        <div className=" w-full h-[25rem] md:h-[19rem] lg:h-[25rem] relative overflow-hidden ">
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
            className=" object-cover md:object-contain object-top rounded-md "
          />
        </div>
      </div>

      {/* <div className=" flex items-center justify-around gap-6 "> */}
      {/* <div className=" mt-3 text-center space-y-1 ">
          <div className=" text-gray-300 ">@{user.userName}</div>
          <div className=" text-[1.3rem] ">{user.name}</div>
        </div> */}

      <div className=" mt-[1rem] space-y-2 ">
        {/* <div className=" flex items-center gap-3 ">
          <div>ScandiFans Profile Visit:</div>
          <div className=" flex items-center gap-2 text-[#D6BFA7] ">
            <div className=" text-[1.5rem]  ">
              <AiOutlineEye />
            </div>
            <span className=" text-[1.3rem] ">{user.view}</span>
          </div>
        </div> */}

        <div className=" flex items-center md:justify-start justify-center gap-3 ">
          <div>OnlyFans Profile Visit:</div>
          <div className=" flex items-center gap-2 text-[1.3rem] text-[#D6BFA7] ">
            <AiOutlineEye className=" text-[1.5rem] " />
            <span>{user.onlyFansVisitonCount}</span>
          </div>
        </div>
        {/* <div className=" flex items-center gap-3 ">
          <div>ScandiFans Profile Reacts:</div>
          <div className=" flex items-center gap-2 ">
            <div
              onClick={() => {
                if (userData?.email && userData?._id) {
                  incrementProfileReact();
                }
              }}
              className={` ${
                userData && userData.email && userData._id && "cursor-pointer"
              } text-[1.3rem] `}
            >
              {userData?.email && userData?._id ? (
                user?.reactedUsers?.includes(userData._id) ? (
                  <FaHeart className="text-red-500" />
                ) : (
                  <FaRegHeart className="text-red-500" />
                )
              ) : (
                <FaHeart className="text-red-500" />
              )}
            </div>
            <span className=" text-[1.3rem] ">{user.react}</span>
          </div>
        </div> */}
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

const AccountInformation = ({ user, getUser }: ContentProps) => {
  const incrementOnlyFansVisitorCount = async (
    userId: string
  ): Promise<void> => {
    if (!userId) {
      console.log("No userId provided");
      return;
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/increment-onlyfans-visitor/${userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (res.ok) {
        console.log("Onlyfans visitor count incremented");
        if (getUser) {
          await getUser();
        }
      } else {
        console.log("Failed to increment onlyfans visitor count");
      }
    } catch (error) {
      console.error("onlyfans visitor count increment error:", error);
    }
  };

  if (!user) return null;

  return (
    <div className="  md:pt-[1.5rem] pb-[2rem] md:pb-[5rem] md:pl-3 lg:pl-[2rem] lg:pr-[1.25rem] w-full ">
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
        <h3 className=" text-[1.5rem] font-medium  font-PlayfairDisplay ">OnlyFans Info</h3>

        <div className=" mt-[2rem] grid grid-cols-3 gap-3  ">
          <div className=" flex flex-col items-center justify-center space-y-3 ">
            <FiVideo className=" text-[1.7rem] " />
            <div className=" bg-transparent py-2 text-center border-2 border-[#D6BFA7] rounded-full w-full ">
              {user.onlyFansInfo?.video}
            </div>
          </div>
          <div className=" flex flex-col items-center justify-center space-y-3 ">
            <AiOutlineCamera className=" text-[1.7rem] " />
            <div className=" bg-transparent py-2 text-center border-2 border-[#D6BFA7] rounded-full w-full ">
              {user.onlyFansInfo?.img}
            </div>
          </div>
          <div className=" flex flex-col items-center justify-center space-y-3 ">
            <FaRegHeart className=" text-[1.7rem] " />
            <div className=" bg-transparent py-2 text-center border-2 border-[#D6BFA7] rounded-full w-full ">
              {user.onlyFansInfo?.react}
            </div>
          </div>
        </div>

        <div className=" mt-[2rem] ">
          <div className=" flex items-center gap-1 ">
            <p>Want to talk to me? I only respond on OnlyFans</p>
            <Image
              src={KissIcon}
              alt="Kiss icon"
              className=" w-[1.5rem] object-contain "
            />
          </div>

          <div className=" mt-6 ">
            <Link
              onClick={() => incrementOnlyFansVisitorCount(user._id)}
              target="_blank"
              href={`https://onlyfans.com/${user.userName}`}
              className=" font-medium px-8 py-3 rounded-lg bg-[#D6BFA7] border-2 border-[#D6BFA7] text-[#000] hover:bg-[#ccb091] hover:border-[#ccb091] transition-colors duration-300 ease-in-out "
            >
              Join Me on OnlyFans
            </Link>
          </div>
        </div>
      </div>

      <div className=" mt-[4rem] ">
        <h3 className=" text-[1.5rem] font-medium font-PlayfairDisplay ">Personal Information</h3>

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

        {/* <div className=" mt-[2rem] space-y-3 ">
          <div className=" flex items-center justify-between ">
            <h3 className=" ">OnlyFans Username:</h3>
            <p className=" text-gray-300 ">{user.userName || "N/A"}</p>
          </div>
          {user.name && (
            <div className=" flex items-center justify-between ">
              <h3 className=" ">Full Name:</h3>
              <p className=" text-gray-300 ">{user.name}</p>
            </div>
          )}
          {user.identity && (
            <div className=" flex items-center justify-between ">
              <h3 className=" ">Identity:</h3>
              <p className=" text-gray-300 ">{user.identity}</p>
            </div>
          )}
          {user.age && (
            <div className=" flex items-center justify-between ">
              <h3 className=" ">Age:</h3>
              <p className=" text-gray-300 ">{user.age}</p>
            </div>
          )}
          {user.nationality && (
            <div className=" flex items-center justify-between ">
              <h3 className=" ">Nationility:</h3>
              <p className=" text-gray-300 ">{user.nationality}</p>
            </div>
          )}
          {user.eyeColor && (
            <div className=" flex items-center justify-between ">
              <h3 className=" ">Eye Color:</h3>
              <p className=" text-gray-300 ">{user.eyeColor}</p>
            </div>
          )}
          {user.hairColor && (
            <div className=" flex items-center justify-between ">
              <h3 className=" ">Hair Color:</h3>
              <p className=" text-gray-300 ">{user.hairColor}</p>
            </div>
          )}
          {user.height && (
            <div className=" flex items-center justify-between ">
              <h3 className=" ">Height:</h3>
              <p className=" text-gray-300 ">{user.height}</p>
            </div>
          )}
        </div> */}

      </div>
    </div>
  );
};

const OnlyFansImgs = ({ user }: ContentProps) => {
  if (!user) return null;

  return (
    <div className=" mt-[1rem] md:mt-[2rem]">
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
