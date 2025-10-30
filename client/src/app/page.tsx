"use client";

import Header from "@/components/Header";
import HomeSidebar from "@/components/HomeSidebar";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  IoIosArrowBack,
  IoIosArrowDown,
  IoIosArrowForward,
} from "react-icons/io";
import ProfileImg1 from "@/assets/ProfileImg1.png";
import ProfileImg2 from "@/assets/ProfileImg2.png";
import ProfileImg3 from "@/assets/ProfileImg3.png";
import { FiVideo } from "react-icons/fi";
import Link from "next/link";
import { AiOutlineCamera } from "react-icons/ai";
import { FaRegHeart } from "react-icons/fa";
import { TbColorFilter } from "react-icons/tb";
import { HomeFetchLoading } from "@/utils/Loading";
import NorwayFlag from "@/assets/norway.png";
import SwedenFlag from "@/assets/sweden.png";
import DenmarkFlag from "@/assets/denmark.png";
import FinlandFlag from "@/assets/finland.png";
import IcelandFlag from "@/assets/iceland.png";

type User = {
  _id: string;
  email: string;
  profileImg?: string;
  description?: string;
  userName?: string;
  name?: string;
  identity?: string;
  age?: number;
  nationality?: string;
  eyeColors?: string[];
  hairColors?: string[];
  heights?: string[];
  isPlanActive: boolean;
  onlyFansInfo: {
    video: number | null;
    img: number | null;
    react: number | null;
  };
};

type ApiResponse = {
  data: User[];
  total: number;
  totalPages: number;
  currentPage: number;
};

type Filters = {
  page: number;
  limit: number;
  nationality: string;
  identity: string[];
  minAge?: string;
  maxAge?: string;
  search: string;
  sortBy: string;
  eyeColors: string[];
  hairColors: string[];
  heights: string[];
};

export default function Home() {
  const [optionsOpen, setOptionsOpen] = useState(false);
  const sortOptions = [
    "Most Popular Today",
    "Newest Profile",
    "Oldest Profiles",
    "Most Liked",
    "Most Videos",
    "Most Pictures",
  ];
  const optionsRef = useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [fetching, setFetching] = useState(false);

  const toggleSidebar = () => setIsOpen(!isOpen);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        optionsRef.current &&
        !optionsRef.current.contains(event.target as Node)
      ) {
        setOptionsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const [users, setUsers] = useState<User[]>([]);
  const [filters, setFilters] = useState<Filters>({
    page: 1,
    limit: 20,
    identity: [],
    nationality: "View All",
    search: "",
    sortBy: "Sort By",
    eyeColors: [],
    hairColors: [],
    heights: [],
  });
  const [totalPages, setTotalPages] = useState<number>(1);

  const sidebarRef = useRef<HTMLDivElement | null>(null);
  
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          isOpen &&
          sidebarRef.current &&
          !sidebarRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
        }
      };
  
      document.addEventListener("mousedown", handleClickOutside);
  
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, [isOpen]);

  useEffect(() => {
    fetchUsers();
  }, [filters]);

  const fetchUsers = async () => {
    try {
      setFetching(true);

      const query = new URLSearchParams();

      if (filters.page) query.append("page", String(filters.page));
      if (filters.limit) query.append("limit", String(filters.limit));
      if (filters.nationality) query.append("nationality", filters.nationality);
      if (filters.minAge) query.append("minAge", filters.minAge);
      if (filters.maxAge) query.append("maxAge", filters.maxAge);
      if (filters.search) query.append("search", filters.search);
      if (filters.sortBy) query.append("sortBy", filters.sortBy);
      if (filters.identity.length > 0) {
        filters.identity.forEach((value) => {
          query.append("identity", value);
        });
      }
      if (filters.eyeColors.length > 0) {
        filters.eyeColors.forEach((value) => {
          query.append("eyeColors", value);
        });
      }
      if (filters.hairColors.length > 0) {
        filters.hairColors.forEach((value) => {
          query.append("hairColors", value);
        });
      }
      if (filters.heights.length > 0) {
        filters.heights.forEach((value) => {
          query.append("heights", value);
        });
      }

      const res = await fetch(
        `${
          process.env.NEXT_PUBLIC_BACKEND_URL
        }/api/user/users?${query.toString()}`
      );

      if (!res.ok) {
        console.log(`HTTP error! status: ${res.status}`);
        return;
      }

      const data: ApiResponse = await res.json();

      setUsers(data.data);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setFetching(false);
    }
  };

  const goToPage = (pageNumber: number) => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    setFilters((prev) => ({ ...prev, page: pageNumber }));
  };

  // console.log(users);
  // 470012

  return (
    <div>
      <Header filters={filters} setFilters={setFilters} />
      <div className=" bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] text-[#fff] min-h-[100vh] pt-[5rem] full-bg pb-[1rem] overflow-hidden ">
        {/* <div
  className="bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] text-[#fff] min-h-[100vh] pt-[5rem] pb-[1rem] relative bg-fix overflow-hidden"
  style={{
    backgroundImage: 'url("/LogoBg1.png")',
    backgroundSize: 'contain',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center center',
    opacity: 0.25,
    pointerEvents: 'none',
    backgroundAttachment: 'fixed', 
    zIndex: 0,
  }}
> */}
        <div className=" max-w-[1400px] mx-auto pt-[4rem] flex gap-10 lg:gap-20 px-3 ">
          <HomeSidebar
            filters={filters}
            setFilters={setFilters}
            isOpen={isOpen}
            setIsOpen={setIsOpen}
            toggleSidebar={toggleSidebar}
            sidebarRef={sidebarRef}
          />
          <div className=" w-full md:w-2/3 relative ">
            <div className=" flex justify-between md:justify-end ">
              <div
                onClick={toggleSidebar}
                className="  cursor-pointer md:hidden flex items-center gap-2 bg-[#D6BFA7] text-[#000] px-5 py-2 rounded-lg "
              >
                <TbColorFilter className=" text-[1.1rem] " />
                <span>Filter</span>
              </div>

              <div className="w-[13rem] relative text-center " ref={optionsRef}>
                <div
                  className="w-full px-2 py-2 border-2 border-[#D6BFA7] rounded-md cursor-pointer flex items-center justify-center gap-3 text-[#D6BFA7] "
                  onClick={() => setOptionsOpen(!optionsOpen)}
                >
                  <span>{filters.sortBy}</span>
                  <IoIosArrowDown
                    className={` ${
                      optionsOpen ? "rotate-180" : ""
                    } transition-all duration-300 ease-in-out text-[1.1rem] `}
                  />
                </div>
                {optionsOpen && (
                  <ul className="absolute w-full border-2 border-[#D6BFA7] rounded-lg mt-1 shadow-lg bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] z-[60] ">
                    {sortOptions.map((option) => (
                      <li
                        key={option}
                        className="px-4 py-2 hover:bg-[#D6BFA7]/20 cursor-pointer "
                        onClick={() => {
                          setFilters({
                            ...filters,
                            sortBy: option,
                          });
                          setOptionsOpen(false);
                        }}
                      >
                        {option}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <div className=" mt-[2rem] md:mt-[.8rem] min-h-[70vh] relative ">
              {!mounted || fetching ? (
                <HomeFetchLoading />
              ) : users.length === 0 ? (
                <div className=" h-[20rem] flex items-center justify-center font-medium text-gray-400 text-lg ">
                  <p>No users found</p>
                </div>
              ) : (
                <Profiles users={users} />
              )}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center items-center mt-6 space-x-2">
                <button
                  className="p-1 rounded-full text-[1.7rem] hover:bg-main text-main hover:text-black disabled:opacity-50 cursor-pointer "
                  onClick={() => goToPage(filters.page - 1)}
                  disabled={filters.page === 1}
                >
                  <IoIosArrowBack />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((page) => {
                    const start = Math.max(1, filters.page - 2);
                    const end = Math.min(totalPages, filters.page + 2);
                    return page >= start && page <= end;
                  })
                  .map((page) => (
                    <button
                      key={page}
                      onClick={() => goToPage(page)}
                      className={`px-3 py-1 border rounded-full hover:bg-main hover:text-[#000] ${
                        filters.page === page
                          ? "bg-main text-black border-main "
                          : " border-main text-main"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                <button
                  className="p-1 rounded-full text-[1.7rem] hover:bg-main text-main hover:text-black disabled:opacity-50 cursor-pointer "
                  onClick={() => goToPage(filters.page + 1)}
                  disabled={filters.page === totalPages}
                >
                  <IoIosArrowForward />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import DefaultVip1 from "@/assets/DefaultVip1.jpg";
import DefaultVip2 from "@/assets/DefaultVip2.jpg";
import DefaultVip3 from "@/assets/DefaultVip3.jpg";
import DefaultVip4 from "@/assets/DefaultVip4.jpg";
import DefaultVip5 from "@/assets/DefaultVip5.jpg";
import DefaultVip6 from "@/assets/DefaultVip6.jpg";
import DefaultVip7 from "@/assets/DefaultVip7.jpg";
import DefaultVip8 from "@/assets/DefaultVip8.jpg";
import { useData } from "@/context/Context";

type ProfilesProps = {
  users: User[];
};

const Profiles = ({ users }: ProfilesProps) => {
  // console.log(users);

  const { userData } = useData();

  const vipImages = [DefaultVip5, DefaultVip6, DefaultVip7, DefaultVip8];

  const incrementProfileView = async (userId: string): Promise<void> => {
    if (!userId) {
      console.log("No userId provided");
      return;
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/increment-profile-view/${userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (res.ok) {
        console.log("Provile view incremented");
      } else {
        console.log("Failed to increment profile view");
      }
    } catch (error) {
      console.error("View increment error:", error);
    }
  };

  const activeUsers = users.filter((user) => user.isPlanActive);
  const inactiveUsers = users.filter((user) => !user.isPlanActive);

  const renderUserCard = (user: User) => {
    const userCountry =
      user.nationality === "Norway"
        ? NorwayFlag
        : user.nationality === "Sweden"
        ? SwedenFlag
        : user.nationality === "Denmark"
        ? DenmarkFlag
        : user.nationality === "Finland"
        ? FinlandFlag
        : user.nationality === "Iceland"
        ? IcelandFlag
        : null;

    function formatNumber(num: number) {
      if (num >= 1_000_000) {
        return (num / 1_000_000).toFixed(2).replace(/\.00$/, "") + "M";
      }
      if (num >= 1_000) {
        return (num / 1_000).toFixed(2).replace(/\.00$/, "") + "K";
      }
      return num.toString();
    }

    return (
      <div
        key={user._id}
        className="shadow-[0px_1px_50px_#D6BFA726] hover:scale-[1.02] transition-all duration-300 ease-in-out w-full rounded-2xl overflow-hidden relative"
      >
        {user.isPlanActive && (
          <div className="absolute z-[50] bg-[#000] py-1 text-center rotate-[-45deg] -left-12 top-4 w-[10rem]">
            <div className="text-center text-sm">VIP</div>
          </div>
        )}

        <Link
          onClick={() => incrementProfileView(user._id)}
          href={`/profile-view/${user._id}`}
          className=" block w-full h-[10rem] relative bg-gradient-to-tr from-black to-[#800020]"
        >
          {userCountry && (
            <div className="absolute top-3 right-3 z-40">
              <Image
                src={userCountry}
                alt="Country flag"
                className="w-[2rem] object-contain"
              />
            </div>
          )}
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
            alt="Profile Img"
            fill
            className="w-full h-full object-cover object-top"
          />
        </Link>
        <div className="bg-[#20050c] pt-1 pb-3">
          <div className="font-semibold text-center border-b border-[#BFA07A] pb-1 mb-1 line-clamp-1 ">
            {user.name || user.userName || "name"}
          </div>
          <div className="grid grid-cols-3 gap-4 pt-3">
            <div className="flex flex-col gap-1 justify-center items-center w-full">
              <FiVideo className="text-[1.4rem]" />
              <div className="text-[#cac8c6]">
                {formatNumber(user.onlyFansInfo.video || 0)}
              </div>
            </div>
            <div className="flex flex-col gap-1 justify-center items-center w-full">
              <AiOutlineCamera className="text-[1.4rem]" />
              <div className="text-[#cac8c6]">
                {formatNumber(user.onlyFansInfo.img || 0)}
              </div>
            </div>
            <div className="flex flex-col gap-1 justify-center items-center w-full">
              <FaRegHeart className="text-[1.4rem]" />
              <div className="text-[#cac8c6]">
                {formatNumber(user.onlyFansInfo.react || 0)}
              </div>
            </div>
          </div>

          <div className="w-full mt-[1rem] px-2">
            <Link
              onClick={() => incrementProfileView(user._id)}
              href={`/profile-view/${user._id}`}
              className="block w-full py-2 px-2 text-center border-2 border-[#BFA07A] hover:bg-[#BFA07A] text-[#fff] transition-colors duration-300 ease-in-out rounded-md"
            >
              View Profile
            </Link>
          </div>
        </div>
      </div>
    );
  };

  const userCount = activeUsers.length;

  // Determine columns based on screen size
  // (You could do this dynamically with a hook, but for SSR safety we’ll assume max 4)
  const columns = 4; // This will match xl:grid-cols-4
  const remainder = userCount % columns;
  const fillersNeeded = remainder === 0 ? 0 : columns - remainder;

  return (
    <div>
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-[.75rem]">
        {[DefaultVip1, DefaultVip2, DefaultVip3, DefaultVip4].map((img, i) => (
          <Link
            key={`vip-${i}`}
            href={
              userData?._id
                ? `/profile/${userData._id}/membership`
                : "/registrering"
            }
            className="cursor-pointer shadow-[0px_1px_50px_#D6BFA726] hover:scale-[1.02] transition-all duration-300 ease-in-out w-full rounded-2xl overflow-hidden relative"
          >
            <Image
              src={img}
              alt={`Default VIP ${i + 1}`}
              className="h-[20rem] object-fill w-full"
            />
          </Link>
        ))}

        {fillersNeeded > 0 &&
          vipImages.slice(0, fillersNeeded).map((vipImage, index) => (
            <Link
              href={`${
                userData?._id
                  ? `/profile/${userData._id}/membership`
                  : "/registrering"
              }`}
              key={`vip-${index}`}
              className="cursor-pointer shadow-[0px_1px_50px_#D6BFA726] hover:scale-[1.02] transition-all duration-300 ease-in-out w-full rounded-2xl overflow-hidden relative"
            >
              <Image
                src={vipImage}
                alt="Default VIP"
                className="h-[20rem] object-fill w-full"
              />
            </Link>
          ))}

        {activeUsers.map((item, index) => (
          <div key={`user-${index}`}>{renderUserCard(item)}</div>
        ))}
      </div>

      {/* Divider */}
      {/* {inactiveUsers.length > 0 && ( */}
      <hr className="h-1 bg-[#D6BFA7] my-6 border-none rounded-full" />
      {/* )} */}

      {/* <div className=" uppercase mt-[2rem] mb-[1rem] font-semibold ">
        Others
      </div> */}

      {/* Inactive Users */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {inactiveUsers.map(renderUserCard)}
      </div>
    </div>
  );
};
