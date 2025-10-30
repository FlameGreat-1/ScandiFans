"use client";

import Image from "next/image";
import React, { useEffect, useState } from "react";
import ProfileImg1 from "@/assets/ProfileImg1.png";
import { GiCheckMark } from "react-icons/gi";
// import { useRouter } from "next/navigation";
import { useData } from "@/context/Context";
import { FetchLoading } from "@/utils/Loading";
import { HiReceiptRefund } from "react-icons/hi2";
import { FaRegSnowflake } from "react-icons/fa6";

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
  subscriptionId?: string;
  eyeColors?: string[];
  hairColors?: string[];
  heights?: string[];
  isPlanActive: boolean;
  view: number;
  react: number;
  remainingPlanDays?: number;
  totalPurchases?: number;
  planDuration?: number;
  isApproved: boolean;
  isPlanFrozen?: boolean;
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

// type Filters = {
//   page: number;
//   limit: number;
//   nationality: string;
//   identity: string[];
//   minAge?: string;
//   maxAge?: string;
//   search: string;
//   sortBy: string;
//   eyeColors: string[];
//   hairColors: string[];
//   heights: string[];
// };

// interface PageProps {
//   params: Promise<{ adminId: string }>;
// }

const Page = () => {
  // const { adminId } = React.use(params);
  const [users, setUsers] = useState<User[]>([]);
  const [fetching, setFetching] = useState(false);
  const { userData } = useData();
  // const [filters, setFilters] = useState<Filters>({
  //   page: 1,
  //   limit: 20,
  //   identity: [],
  //   nationality: "View All",
  //   search: "",
  //   sortBy: "Sort By",
  //   eyeColors: [],
  //   hairColors: [],
  //   heights: [],
  // });
  // const [totalPages, setTotalPages] = useState<number>(1);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    if (!userData.token) {
      console.log("You are not authenticated");
      return;
    }

    try {
      setFetching(true);

      // const query = new URLSearchParams();

      // if (filters.page) query.append("page", String(filters.page));
      // if (filters.limit) query.append("limit", String(filters.limit));
      // if (filters.nationality) query.append("nationality", filters.nationality);
      // if (filters.minAge) query.append("minAge", filters.minAge);
      // if (filters.maxAge) query.append("maxAge", filters.maxAge);
      // if (filters.search) query.append("search", filters.search);
      // if (filters.sortBy) query.append("sortBy", filters.sortBy);
      // if (filters.identity.length > 0) {
      //   filters.identity.forEach((value) => {
      //     query.append("identity", value);
      //   });
      // }
      // if (filters.eyeColors.length > 0) {
      //   filters.eyeColors.forEach((value) => {
      //     query.append("eyeColors", value);
      //   });
      // }
      // if (filters.hairColors.length > 0) {
      //   filters.hairColors.forEach((value) => {
      //     query.append("hairColors", value);
      //   });
      // }
      // if (filters.heights.length > 0) {
      //   filters.heights.forEach((value) => {
      //     query.append("heights", value);
      //   });
      // }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/all-purchased-users`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userData.token}`,
          },
        }
      );

      if (!res.ok) {
        console.log(`HTTP error! status: ${res.status}`);
        return;
      }

      const data: ApiResponse = await res.json();

      setUsers(data.data);
      // setTotalPages(data.totalPages);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setFetching(false);
    }
  };

  // const goToPage = (pageNumber: number) => {
  //   setFilters((prev) => ({ ...prev, page: pageNumber }));
  // };

  // console.log(users);

  return (
    <div>
      <div className=" mb-[2rem] ">
        <h3 className=" text-[1.5rem] font-medium *: ">Purchased Users</h3>
      </div>
      {fetching ? (
        <div className=" h-[20rem] relative ">
          <FetchLoading />
        </div>
      ) : (
        <UsersTable users={users} fetchUsers={fetchUsers} />
      )}
    </div>
  );
};

export default Page;

type ProfilesProps = {
  users: User[];
  fetchUsers: () => void;
  // adminId: string;
};

const UsersTable = ({ users, fetchUsers }: ProfilesProps) => {
  const [toastMessage, setToastMessage] = useState({
    type: "",
    message: "",
  });

  const { userData } = useData();

  const handleRefund = async (userId: string) => {
    if (!userData.token) {
      setToastMessage({
        type: "ERROR",
        message: "You are not authenticated for refund",
      });
      return;
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/refund-subscription/${userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userData.token}`,
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setToastMessage({
          type: "error",
          message: data?.message || "Refund failed",
        });
        return;
      }

      setToastMessage({
        type: "success",
        message: data?.message || "Refund successful",
      });
    } catch (error) {
      console.error("Refund request error:", error);
      setToastMessage({
        type: "error",
        message: "Something went wrong. Please try again.",
      });
    }
  };

  const handleFreezeMembership = async (userId: string) => {
    if (!userData.token) {
      setToastMessage({
        type: "ERROR",
        message: "You are not authenticated to perform this action.",
      });
      return;
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/freeze-membership/${userId}`,
        {
          method: "PUT", // or PATCH — match your backend route
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userData.token}`,
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setToastMessage({
          type: "ERROR",
          message: data?.message || "Failed to update membership status.",
        });
        return;
      }

      setToastMessage({
        type: "SUCCESS",
        message: data?.message || "Membership status updated successfully.",
      });

      fetchUsers();
    } catch (error) {
      console.error("Freeze membership error:", error);
      setToastMessage({
        type: "ERROR",
        message: "Something went wrong. Please try again.",
      });
    }
  };

  const getPlanPrice = (days: number): string => {
    const prices: Record<number, number> = {
      7: 449,
      15: 799,
      30: 1399,
      60: 2299,
      90: 2899,
      180: 4499,
    };

    return prices[days] ? `Nok ${prices[days]} / ${days}d` : `${days}d`;
  };

  // console.log(users);

  return (
    <div className="overflow-x-auto table-scrollbar ">
      <table className=" w-full mx-auto my-6 ">
        <thead>
          <tr className="bg-[#D6BFA7] text-[#202020] border-none ">
            <th className="py-3 px-3 text-left whitespace-nowrap border-b">
              Img & Name
            </th>
            <th className="py-3 px-3 text-center whitespace-nowrap border-b">
              Subscription Id
            </th>
            <th className="py-3 px-3 text-center whitespace-nowrap border-b">
              Nationality
            </th>
            <th className="py-3 px-3 text-center whitespace-nowrap border-b">
              Identity
            </th>
            <th className="py-3 px-3 text-center whitespace-nowrap border-b">
              Remaining Days
            </th>
            <th className="py-3 px-3 text-center whitespace-nowrap border-b">
              Current Plan
            </th>
            <th className="py-3 px-3 text-center whitespace-nowrap border-b">
              Status
            </th>
            <th className="py-3 pl-2 pr-10 text-end whitespace-nowrap border-b">
              Action
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user, idx) => (
            <tr
              key={idx}
              className=" transition duration-300 border-b border-[#5f554a] "
            >
              <td className="pt-3 pb-2 px-2 whitespace-nowrap text-left flex items-center gap-2 ">
                <div className=" relative w-[3rem] h-[3rem] ">
                  <Image
                    src={user.profileImg || ProfileImg1}
                    fill
                    alt="Category Icon"
                    className=" object-cover border-2 bg-[#D6BFA7]/50 border-[#D6BFA7] rounded-full "
                  />
                </div>
                {user?.userName || "username"}
              </td>
              <td className="py-3 px-2 whitespace-nowrap text-center">
                {user?.subscriptionId || "N/A"}
              </td>
              <td className="py-3 px-2 whitespace-nowrap text-center">
                {user?.nationality || "N/A"}
              </td>
              <td className="py-3 px-2 whitespace-nowrap text-center">
                {user?.identity || "N/A"}
              </td>
              <td className="py-3 px-2 whitespace-nowrap text-center">
                {user?.remainingPlanDays || "N/A"}
              </td>
              <td className="py-3 px-2 whitespace-nowrap text-center">
                {getPlanPrice(user?.planDuration ?? 0)}
              </td>
              <td className={`  py-3 px-2 whitespace-nowrap text-end `}>
                <div
                  className={` text-[1.5rem]  ${
                    user.isApproved ? "text-green-500 " : "text-gray-600"
                  } p-3 rounded-full w-fit mx-auto `}
                >
                  <GiCheckMark />
                </div>
              </td>
              <td className=" py-3 flex justify-end pr-3 ">
                <div className=" flex items-center gap-2 ">
                  <div
                    onClick={() => handleRefund(user._id)}
                    className=" p-3 rounded-full bg-[#D6BFA7]/20 hover:bg-[#D6BFA7]/40 transition-colors duration-300 ease-in-out cursor-pointer text-[1.6rem] "
                  >
                    <HiReceiptRefund />
                  </div>
                  <div
                    onClick={() => handleFreezeMembership(user._id)}
                    className={` ${user.isPlanFrozen ? "bg-[#D6BFA7] text-[#000]": "bg-[#D6BFA7]/20 text-[#fff]"} p-3 rounded-full  hover:bg-[#D6BFA7] hover:text-[#000] transition-colors duration-300 ease-in-out cursor-pointer text-[1.6rem] `}
                  >
                    <FaRegSnowflake />
                  </div>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {toastMessage.message && toastMessage.type && (
        <p
          className={` text-sm mt-2 ${
            toastMessage.type === "ERROR" ? "text-red-500" : "text-green-500"
          } `}
        >
          {toastMessage.message}
        </p>
      )}

      {/* <TransactionPagination /> */}
    </div>
  );
};

// const TransactionPagination = () => {
//   const [pageNumber, setPageNumber] = useState(0);
//   const page = 5;
//   const updatePageNumber = (num: number) => {
//     if (num > page - 1 || 0 > num) {
//       return setPageNumber(0);
//     }
//     setPageNumber(num);
//   };
//   return (
//     <div className=" pt-[2rem] flex items-center justify-between ">
//       <p>Showing 1 to 10 of 50 entries</p>
//       <div className="flex justify-center items-center gap-5 p-2 rounded-md w-fit select-none">
//         {/* left arrow */}
//         <div
//           onClick={() => {
//             updatePageNumber(pageNumber - 1);
//           }}
//           className="text-[12px] cursor-pointer font-semibold mt-1 "
//         >
//           PREV
//         </div>
//         <div className="flex justify-center items-center gap-2 ">
//           {[...Array(page).keys()].map((item, ind) => (
//             <div
//               key={item}
//               onClick={() => {
//                 setPageNumber(item);
//               }}
//               className={`cursor-pointer hover:scale-110  border-b-2  text-sm scale-100 transition-all duration-200 px-3 ${
//                 pageNumber === item ? "border-[#D6BFA7]" : "border-[#49423a]"
//               }   font-semibold text-[#D6BFA7]   py-[6px] `}
//             >
//               {item + 1}
//             </div>
//           ))}
//         </div>
//         {/* right arrow */}
//         <div
//           onClick={() => {
//             updatePageNumber(pageNumber + 1);
//           }}
//           className="text-[12px] cursor-pointer font-semibold"
//         >
//           NEXT
//         </div>
//       </div>
//     </div>
//   );
// };
