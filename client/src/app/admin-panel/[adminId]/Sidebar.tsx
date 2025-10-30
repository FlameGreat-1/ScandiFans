"use client";

import React, { RefObject } from "react";
import { IoSettingsOutline } from "react-icons/io5";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { RxCross1 } from "react-icons/rx";
import { RiProfileLine, RiUserAddLine } from "react-icons/ri";
import { BiSolidPurchaseTagAlt } from "react-icons/bi";
import { FaFileInvoiceDollar, FaUsers } from "react-icons/fa6";

interface SidebarProps {
  id: string;
  isOpenSidebar: boolean;
  setIsOpenSidebar: React.Dispatch<React.SetStateAction<boolean>>;
  sidebarRef: RefObject<HTMLDivElement | null>;
}

const Sidebar = ({ id, isOpenSidebar, setIsOpenSidebar,  sidebarRef }: SidebarProps) => {
  const currentPath = usePathname();

  const items1 = [
    {
      name: "Dashboard",
      icon: <RiProfileLine />,
      path: `/admin-panel/${id}`,
    },
    {
      name: "All Users",
      icon: <FaUsers />,
      path: `/admin-panel/${id}/all-users`,
    },
    {
      name: "Add User",
      icon: <RiUserAddLine />,
      path: `/admin-panel/${id}/add-user`,
    },
    {
      name: "Memberships",
      icon: <BiSolidPurchaseTagAlt />,
      path: `/admin-panel/${id}/memberships`,
    },
    {
      name: "Transaction History",
      icon: <FaFileInvoiceDollar />,
      path: `/admin-panel/${id}/transaction-history`,
    },
    {
      name: "Setting",
      icon: <IoSettingsOutline />,
      path: `/admin-panel/${id}/setting`,
    },
  ];

  // console.log(isOpenSidebar);

  return (
    <div
      className={` md:relative fixed inset-0 z-40 transition-opacity duration-300 ${
        isOpenSidebar ? "bg-black/30 pointer-events-auto" : "bg-transparent md:pointer-events-auto pointer-events-none"
      }`}
      onClick={() => setIsOpenSidebar(false)} // close when clicking outside
    >
    <div
     ref={sidebarRef}
     onClick={(e) => e.stopPropagation()}
      className={` ${
        isOpenSidebar
          ? "translate-x-0"
          : " xl:translate-x-0 translate-x-[-100%]"
      } w-[300px] border-r border-[#524a41] fixed bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] xl:bg-none xl:bg-transparent xl:pt-0 pt-[2rem] z-50 top-0 left-0 h-[100vh] flex flex-col justify-between pb-[2rem] transition-all duration-300 overflow-hidden `}
    >
      <div className=" px-[1rem] flex flex-col justify-between h-full ">
        <div className=" pt-[5rem] space-y-3  ">
          <div className=" xl:hidden flex justify-end text-[#fff] pr-5 pb-[1.5rem] ">
            <div
              onClick={() => setIsOpenSidebar(false)}
              className=" cursor-pointer text-[1.4rem] p-2 bg-[#fff]/20 rounded-full "
            >
              <RxCross1 />
            </div>
          </div>
          <div className=" lg:pt-[1rem] pt-[1rem] space-y-3 ">
            {items1.map((item, idx) => (
              <Link
                href={item.path}
                key={idx}
                onClick={() => setIsOpenSidebar(false)}
                className={` ${
                  item.path === currentPath
                    ? "bg-[#D6BFA7]/30 text-[#fff]"
                    : " bg-transparent text-[#cac8c6] "
                } flex items-center gap-3 hover:bg-[#D6BFA7]/30 py-2 pr-3 pl-5 rounded-lg text-[1.1rem] group  `}
              >
                <div
                  className={` ${
                    item.path === currentPath
                      ? "text-[#F4F1ED]"
                      : " text-[#cac8c6] "
                  } group-hover:text-[#F4F1ED] text-[1.4rem] `}
                >
                  {item.icon}
                </div>
                <div
                  className={` ${
                    item.path === currentPath
                      ? "text-[#F4F1ED]"
                      : " text-[#cac8c6] "
                  } text-[1.2rem] group-hover:text-[#F4F1ED] `}
                >
                  {item.name}
                </div>
              </Link>
            ))}
          </div>
        </div>
        <div className=" text-[#fff] text-[2rem] font-medium ">Admin Panel</div>
      </div>
    </div>
    </div>
  );
};

export default Sidebar;
