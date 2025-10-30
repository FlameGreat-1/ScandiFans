"use client";

import React, { useEffect, useState } from "react";
import { useData } from "@/context/Context";
import { IoArrowBackSharp } from "react-icons/io5";
import Link from "next/link";
import { HiReceiptRefund } from "react-icons/hi2";
import { FetchLoading } from "@/utils/Loading";

type User = {
  _id?: string;
  profileImg: string;
  userName?: string;
  totalPurchases: number;
  memberships: Membership[];
};

type Membership = {
  _id: string;
  userId: string;
  planDuration: number;
  price: number;
  paymentDate: string;
  paymentIntentId: string;
};

type SingleUserResponse = {
  success: boolean;
  user: {
    profileImg: string;
    username: string;
    totalPurchases: number;
    memberships: Membership[];
  };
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

interface PageProps {
  params: Promise<{ adminId: string; userId: string }>;
}

const Page: React.FC<PageProps> = ({ params }) => {
  const { adminId, userId } = React.use(params);
  const [user, setUser] = useState<User | null>(null);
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
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/all-purchased-users/${userId}`,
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

      const data: SingleUserResponse = await res.json();

      setUser(data.user);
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

  // console.log(user);

  return (
    <div>
      <Link
        href={`/admin-panel/${adminId}/memberships`}
        className=" p-3 mb-[2rem] rounded-full text-[#fff] bg-[#D6BFA7]/10 text-[1.4rem] block w-fit "
      >
        <IoArrowBackSharp />
      </Link>
      <div className=" ">
        <h3 className=" text-[1.5rem] font-medium *: ">
          Total Purchases: {user?.memberships.length}
        </h3>
      </div>
      {fetching ? (
        <div className=" h-[20rem] relative ">
          <FetchLoading />
        </div>
      ) : (
        user && <MembershipTable user={user} />
      )}
    </div>
  );
};

export default Page;

type TableProps = {
  user: User;
  // adminId: string;
};

const MembershipTable = ({ user }: TableProps) => {
  return (
    <div className="overflow-x-auto">
      <table className=" w-full mx-auto my-6">
        <thead>
          <tr className="bg-[#D6BFA7] text-[#202020] border-none ">
            <th className="py-3 px-4 whitespace-nowrap ">Payment Id</th>
            <th className="py-3 px-4 whitespace-nowrap ">Duration</th>
            <th className="py-3 px-4 whitespace-nowrap ">Price</th>
            <th className="py-3 px-4 whitespace-nowrap ">Date</th>
            <th className="py-3 px-4 whitespace-nowrap ">Refund</th>
          </tr>
        </thead>
        <tbody>
          {user.memberships.map((membership, idx) => (
            <tr
              key={idx}
              className="hover:bg-[#D6BFA7]/20 transition duration-300 border-b border-[#5f554a] "
            >
              <td className="py-3 px-2 whitespace-nowrap text-center ">
                {membership.paymentIntentId || "N/A"}
              </td>
              <td className="py-3 px-2 whitespace-nowrap text-center">
                {membership.planDuration || "N/A"}
              </td>
              <td className="py-3 px-2 whitespace-nowrap text-center">
                {membership.price || "N/A"}
              </td>
              <td className="py-3 px-2 whitespace-nowrap text-center">
                {new Date(membership.paymentDate).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </td>
              <td className="py-3 px-2 whitespace-nowrap text-center flex justify-center text-[1.4rem] ">
                <div className=" p-3 rounded-full bg-[#D6BFA7]/20 cursor-pointer ">
                  <HiReceiptRefund />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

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
