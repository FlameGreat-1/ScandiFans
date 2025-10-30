"use client";
import { PageLoading } from "@/utils/Loading";
import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import { HiMiniBars3BottomRight } from "react-icons/hi2";
import { useData } from "@/context/Context";

export default function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ userId: string }>;
}) {
  const [id, setId] = useState<string | null>(null);
  const [isOpenSidebar, setIsOpenSidebar] = useState(false);
  const [isAccountDeactivated, setIsAccountDeactivated] = useState(false);
  const [fetching, setFetching] = useState(false)
  const [error, setError] = useState("");
  const { userData } = useData();

  useEffect(() => {
    params.then((res) => {
      setId(res.userId);
    });
  }, [params]);

  useEffect(() => {
    const getUserStatus = async () => {
      try {
        if (!userData?.token) {
          throw new Error("No token available");
        }
        setFetching(true)

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/check-status`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${userData.token}`,
            },
          }
        );

        if (!res.ok) {
          throw new Error("Failed to fetch user status");
        }

        const data = await res.json();
        setIsAccountDeactivated(data.isAccountDeactivated);
      } catch (err: unknown) {
        console.error(err);

        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Unknown error");
        }
      }
      finally{
        setFetching(false)
      }
    };

    if (userData?.token) {
      getUserStatus();
    }
  }, []);

  if(fetching){
    return(
      <PageLoading />
    )
  }

  if(error){
    return(
      <div>
        <TopBar />
        <div className=" bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] min-h-[100vh] text-[#D6BFA7] flex items-center justify-center ">
        <p className=" max-w-[500px] text-center lg:text-[1.2rem] ">
          {error}
          <a
            href="mailto:support@yourplatform.com"
            className="text-blue-600 underline"
          >
            support@yourplatform.com
          </a>
          .
        </p>
      </div>
      </div>
    )
  }

  if (isAccountDeactivated) {
    return (
      <div>
        <TopBar />
        <div className=" bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] min-h-[100vh] text-[#D6BFA7] flex items-center justify-center ">
        <p className=" max-w-[500px] text-center lg:text-[1.2rem] ">
          Your account has been <strong>deactivated</strong> by the platform. To
          reactivate it, please email us at{" "}
          <a
            href="mailto:support@yourplatform.com"
            className="text-blue-600 underline"
          >
            support@yourplatform.com
          </a>
          .
        </p>
      </div>
      </div>
    );
  }

  if (!id) {
    return <PageLoading />;
  }

  // console.log(isAccountDeactivated);

  return (
    <div className=" bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] ">
      <div className=" min-h-[100vh] max-w-[1400px] mx-auto ">
        <TopBar />
        <div className=" pt-[8rem] flex px-3 ">
          <Sidebar
            id={id}
            isOpenSidebar={isOpenSidebar}
            setIsOpenSidebar={setIsOpenSidebar}
          />
          <div
            className={` ${
              isOpenSidebar ? "ml-[0px]" : "xl:ml-[30px]"
            } text-[#fff] w-full lg:pl-10 transition-all duration-300 ease-in-out `}
          >
            <div
              onClick={() => setIsOpenSidebar(true)}
              className=" lg:hidden flex mb-4 w-fit cursor-pointer text-[1.4rem] p-2 bg-[#fff]/20 rounded-full "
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
