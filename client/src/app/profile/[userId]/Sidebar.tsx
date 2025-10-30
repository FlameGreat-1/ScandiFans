"use client";

import React from "react";
import { IoSettingsOutline } from "react-icons/io5";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BsInfoSquare } from "react-icons/bs";
import { RxCross1 } from "react-icons/rx";
import { RiProfileLine } from "react-icons/ri";
import { MdOutlineCardMembership } from "react-icons/md";

interface SidebarProps {
  id: string;
  isOpenSidebar: boolean;
  setIsOpenSidebar: React.Dispatch<React.SetStateAction<boolean>>;
}

const Sidebar = ({ id, isOpenSidebar, setIsOpenSidebar }: SidebarProps) => {
  const currentPath = usePathname();

  const items1 = [
    {
      name: "Profile",
      icon: <RiProfileLine />,
      path: `/profile/${id}`,
    },
    {
      name: "OnlyFans Info",
      icon: <BsInfoSquare />,
      path: `/profile/${id}/onlyFans-Info`,
    },
    {
      name: "Membership",
      icon: <MdOutlineCardMembership />,
      path: `/profile/${id}/membership`,
    },
    {
      name: "Setting",
      icon: <IoSettingsOutline />,
      path: `/profile/${id}/setting`,
    },
  ];

  // console.log(isOpenSidebar);
  


  return (
    <div
      className={` ${
        isOpenSidebar ? "translate-x-0" : " lg:translate-x-0 translate-x-[-100%]"
      } z-[40] lg:w-[400px] w-[250px] lg:relative lg:bg-transparent bg-[#26030A] lg:pt-0 pt-[8rem] fixed top-0 left-0 h-[100vh] flex flex-col justify-between pb-[2rem] transition-all duration-300 overflow-hidden `}
    >
      <div>
        <div className=" space-y-3 ">
          <div className=" lg:hidden flex justify-end text-[#fff] pr-5 pb-[1.5rem] ">
            <div onClick={()=> setIsOpenSidebar(false)} className=" cursor-pointer text-[1.4rem] p-2 bg-[#fff]/20 rounded-full ">
            <RxCross1 />
          </div>
          </div>
          <div className=" text-[#fff] px-4 ">Menu</div>
          <div className=" pt-[1rem] space-y-2 ">
            {items1.map((item, idx) => (
              <Link
                href={item.path}
                key={idx}
                onClick={()=> setIsOpenSidebar(false)}
                className={` ${
                  item.path === currentPath
                    ? "bg-[#F4F1ED]/10 text-[#F4F1ED]"
                    : " bg-transparent text-[#cac8c6] "
                } flex items-center gap-3 hover:bg-[#F4F1ED]/10 py-2 px-4 rounded-md text-[1.1rem] group  `}
              >
                <div
                  className={` ${
                    item.path === currentPath
                      ? "text-[#F4F1ED]"
                      : " text-[#cac8c6] "
                  } group-hover:text-[#F4F1ED] `}
                >
                  {item.icon}
                </div>
                <div
                  className={` ${
                    item.path === currentPath
                      ? "text-[#F4F1ED]"
                      : " text-[#cac8c6] "
                  } text-[1rem] group-hover:text-[#F4F1ED] `}
                >
                  {item.name}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;



