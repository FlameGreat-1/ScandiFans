"use client";

import { useData } from "@/context/Context";
import { FetchLoading } from "@/utils/Loading";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { FaArrowRightLong } from "react-icons/fa6";
import { GiCheckMark } from "react-icons/gi";

interface OnlyFansInfo {
  video?: number | null;
  img?: number | null;
  react?: number | null;
  imgs?: string[];
  videos?: string;
}

interface UserType {
  _id: string;
  email: string;
  profileImg: string;
  description?: string;
  userName?: string;
  name?: string;
  identity?: string;
  age?: number | null;
  nationality?: string;
  eyeColor?: string;
  hairColor?: string;
  height?: string;
  view?: number;
  react?: number;
  isPlanActive: boolean;
  isPlanFrozen?: boolean;
  planDuration: number;
  remainingDays?: number;
  onlyFansInfo?: OnlyFansInfo;
}

interface PageProps {
  params: Promise<{ userId: string }>;
}

const Page: React.FC<PageProps> = ({ params }) => {
  const { userId } = React.use(params);
  const [user, setUser] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { userData, setUserData } = useData();
  const [toastMessage, setToastMessage] = useState({
    type: "",
    message: "",
  });

  const getUser = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/me/${userId}`
      );
      if (!res.ok) {
        throw new Error("Failed to fetch user");
      }
      const data = await res.json();
      setUser(data.user);
    } catch (err: unknown) {
      console.error(err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unknown error");
      }
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    getUser();
  }, [userId]);

  const cancelMembership = async () => {
    console.log("working...");

    if (!userData.token) {
      setToastMessage({
        type: "ERROR",
        message: "You do not authenticate to cancel membership",
      });
      return;
    }

    if (
      !user?.isPlanActive ||
      (user?.planDuration && user.planDuration === 0)
    ) {
      setToastMessage({
        type: "ERROR",
        message: "You do not have any active plan now",
      });
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/${userId}/cancel-membership`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${userData.token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        setToastMessage({
          type: "ERROR",
          message: errorData.message || "Failed to cancel membership",
        });
        return;
      }

      getUser();

      setToastMessage({
        type: "SUCCESS",
        message: "Membership cancelled successfully!!",
      });
      setUserData({
        ...userData,
        isPlanActive: false,
        planDuration: 0
      })

      // return await response.json();
    } catch (error) {
      console.error("Cancel membership error:", error);
      setToastMessage({
        type: "ERROR",
        message: "Failed to cancel membership",
      });
    }
  };

  if (loading)
    return (
      <div className=" relative min-h-[20rem] ">
        <FetchLoading />
      </div>
    );
  if (error) return <div>Error: {error}</div>;
  if (!user) return <div>No user data</div>;

  console.log(user);

  return (
    <div>
      <div className="w-full max-w-[25rem] mx-auto bg-[#D6BFA7]/10 rounded-xl p-5 text-center shadow-md mt-[2rem] ">
        <div className=" flex items-center justify-between ">
          <div className=" text-[#F4F1ED] text-base ">Membership Status</div>
          <div
            className={`bg-[#D6BFA7]/30 py-1.5 w-[6rem] rounded-full font-semibold inline-flex items-center justify-center gap-2 ${
              user.isPlanFrozen
                ? "text-[#D6BFA7]"
                : user.isPlanActive
                ? "text-[#D6BFA7]"
                : "text-[#cac8c6]"
            }`}
          >
            <div className="text-sm">
              {user.isPlanFrozen ? (
                "Frozen"
              ) : user.isPlanActive ? (
                <div className="flex items-center gap-2 text-green-500">
                  <GiCheckMark />
                  <span>Active</span>
                </div>
              ) : (
                "Inactive"
              )}
            </div>
          </div>
        </div>

        {/* {
          user.isPlanFrozen && <div
          className={` bg-[#D6BFA7]/30 mt-2 
            text-[#D6BFA7]
           py-1.5 w-[6rem] rounded-full font-semibold ml-auto gap-2 text-sm `}
        >
          Frozen
        </div>
        } */}

        <div className="mb-4 mt-14 ">
          <div className="text-4xl font-bold text-[#D6BFA7] leading-none">
            {user.remainingDays}
          </div>
          <div className="text-gray-400 text-sm mt-1">days remaining</div>
        </div>

        {user.isPlanActive ? (
          <div
            onClick={cancelMembership}
            className=" mt-[1rem] w-full cursor-pointer max-w-[25rem] mx-auto bg-[#D6BFA7]/30 text-[#fff] py-3 px-5 rounded-lg font-semibold flex items-center justify-center gap-2 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 text-sm "
          >
            <span>Cancel Membership</span>
            <FaArrowRightLong />
          </div>
        ) : (
          <Link
            href={`/planer`}
            className="w-full bg-gradient-to-r from-[#D6BFA7]/30 to-[#D6BFA7] text-[#fff] py-3 px-5 rounded-lg font-semibold flex items-center justify-center gap-2 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 text-sm "
          >
            <span>Upgrade</span>
            <FaArrowRightLong />
          </Link>
        )}
      </div>

      {toastMessage.type && toastMessage.message && (
        <p
          className={` text-sm mt-2 text-center ${
            toastMessage.type === "ERROR" ? "text-red-500" : "text-green-500"
          } `}
        >
          {toastMessage.message}
        </p>
      )}
    </div>
  );
};

export default Page;
