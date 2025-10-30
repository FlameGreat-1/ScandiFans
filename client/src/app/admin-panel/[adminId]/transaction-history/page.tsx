"use client";

import React, { useEffect, useState } from "react";
import { useData } from "@/context/Context";
import { FetchLoading } from "@/utils/Loading";
import Image from "next/image";
import ProfileImg1 from "@/assets/ProfileImg1.png";

type Transaction = {
  _id?: string;
  userId: {
    _id?: string;
    userName: string;
    email?: string;
    profileImg?: string;
  };
  planDuration: number;
  price: number;
  title: string;
  paymentDate: string;
  subscriptionId?: string;
};


// type SingleUserResponse = {
//   success: boolean;
//   user: {
//     profileImg: string;
//     username: string;
//     totalPurchases: number;
//     memberships: Membership[];
//   };
// };

// type Filters = {
//   page: number;
//   limit: number;
// };

interface PageProps {
  params: Promise<{ adminId: string; userId: string }>;
}

const Page: React.FC<PageProps> = () => {
  // const { adminId, userId } = React.use(params);
  const [transactions, setTransactions] = useState([]);
  const [fetching, setFetching] = useState(false);
  const { userData } = useData();
  // const [filters, setFilters] = useState<Filters>({
  //   page: 1,
  //   limit: 20,
  // });
  const filters = {
    page: 1,
    limit: 20,
  };
  // const [totalPages, setTotalPages] = useState<number>(1);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    if (!userData.token) {
      console.log("You are not authenticated");
      return;
    }

    try {
      setFetching(true);

      const query = new URLSearchParams();
      if (filters.page) query.append("page", String(filters.page));
      if (filters.limit) query.append("limit", String(filters.limit));

      const res = await fetch(
        `${
          process.env.NEXT_PUBLIC_BACKEND_URL
        }/api/admin/transactions?${query.toString()}`,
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

      const data = await res.json();

      setTransactions(data.transactions);
      // setTotalPages(data.totalPages);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    } finally {
      setFetching(false);
    }
  };

  // const goToPage = (pageNumber: number) => {
  //   setFilters((prev) => ({ ...prev, page: pageNumber }));
  // };

  // console.log(transactions);

  return (
    <div>
      <div className=" ">
        <h3 className=" text-[1.5rem] font-medium *: ">
          Total Transactions: {transactions.length}
        </h3>
      </div>
      {fetching ? (
        <div className=" h-[20rem] relative ">
          <FetchLoading />
        </div>
      ) : (
        transactions.length > 0 && (
          <MembershipTable transactions={transactions} />
        )
      )}
    </div>
  );
};

export default Page;

type TableProps = {
  transactions: Transaction[];
};

const MembershipTable = ({ transactions }: TableProps) => {
  return (
    <div className="overflow-x-auto table-scrollbar ">
      <table className=" w-full mx-auto my-6">
        <thead>
          <tr className="bg-[#D6BFA7] text-[#202020] border-none ">
            <th className="py-3 px-4 whitespace-nowrap text-left ">
              Img & Name
            </th>
            <th className="py-3 px-4 whitespace-nowrap text-center ">Email</th>
            <th className="py-3 px-4 whitespace-nowrap ">SubscriptionId</th>
            <th className="py-3 px-4 whitespace-nowrap ">Duration (Day)</th>
            <th className="py-3 px-4 whitespace-nowrap ">Price</th>
            <th className="py-3 px-4 whitespace-nowrap ">Date</th>
            {/* <th className="py-3 px-4 whitespace-nowrap ">Refund</th> */}
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction, idx) => (
            <tr
              key={idx}
              className="hover:bg-[#D6BFA7]/20 transition duration-300 border-b border-[#5f554a] "
            >
              <td className="pt-3 pb-2 px-2 whitespace-nowrap text-left flex items-center gap-2 ">
                <div className=" relative w-[3rem] h-[3rem] ">
                  <Image
                    src={transaction.userId?.profileImg || ProfileImg1}
                    fill
                    alt="Category Icon"
                    className=" object-cover border-2 bg-[#D6BFA7]/50 border-[#D6BFA7] rounded-full "
                  />
                </div>
                {transaction.userId?.userName || "username"}
              </td>
              <td className="py-3 px-2 whitespace-nowrap text-center ">
                {transaction.userId?.email || "N/A"}
              </td>
              <td className="py-3 px-2 whitespace-nowrap text-center ">
                {transaction.subscriptionId || "N/A"}
              </td>
              <td className="py-3 px-2 whitespace-nowrap text-center">
                {transaction.planDuration || "N/A"}
              </td>
              <td className="py-3 px-2 whitespace-nowrap text-center">
                {transaction.price || "N/A"}
              </td>
              <td className="py-3 px-2 whitespace-nowrap text-center">
                {new Date(transaction.paymentDate).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </td>
              {/* <td className="py-3 px-2 whitespace-nowrap text-center flex justify-center text-[1.4rem] ">
                <div className=" p-3 rounded-full bg-[#D6BFA7]/20 cursor-pointer ">
                  <HiReceiptRefund />
                </div>
              </td> */}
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
