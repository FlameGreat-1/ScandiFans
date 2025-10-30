"use client";
import { PageLoading } from "@/utils/Loading";
import React, { useState, useEffect, useRef } from "react";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import { HiMiniBars3BottomRight } from "react-icons/hi2";
import { useData } from "@/context/Context";
import { useRouter } from "next/navigation";

export default function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ adminId: string }>;
}) {
  const [id, setId] = useState<string | null>(null);
  const [isOpenSidebar, setIsOpenSidebar] = useState(false);
  const { userData } = useData();
  const router = useRouter();

  const sidebarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isOpenSidebar &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node)
      ) {
        setIsOpenSidebar(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpenSidebar]);


  useEffect(() => {
    if (!userData || !userData._id) {
      router.push("/admin-login");
    }
  }, [userData]);

  useEffect(() => {
    params.then((res) => {
      setId(res.adminId);
    });
  }, [params]);

  if (!id) {
    return <PageLoading />;
  }

  return (
    <div className=" bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] ">
      <div className="min-h-[100vh] ">
        <TopBar />
        <div className=" pt-[7rem] flex px-3 ">
          <Sidebar
            id={id}
            isOpenSidebar={isOpenSidebar}
            setIsOpenSidebar={setIsOpenSidebar}
             sidebarRef={sidebarRef}
          />
          <div
            className={` ${
              isOpenSidebar ? "pl-[0px]" : "xl:pl-[320px]"
            } text-[#fff] w-full  transition-all duration-300 pb-[2rem] ease-in-out `}
          >
            <div
              onClick={() => setIsOpenSidebar(true)}
              className=" xl:hidden flex mb-4 w-fit cursor-pointer text-[1.4rem] p-2 bg-[#fff]/20 rounded-full "
            >
              <HiMiniBars3BottomRight />
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
