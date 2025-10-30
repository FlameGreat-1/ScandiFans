"use client";

import Image from "next/image";
import React, { useEffect, useState } from "react";
import ProfileImg1 from "@/assets/ProfileImg1.png";
import { GiCheckMark } from "react-icons/gi";
import { useRouter } from "next/navigation";
import { useData } from "@/context/Context";
import { IoClose, IoPersonRemoveOutline } from "react-icons/io5";
import { ButtonLoading, FetchLoading } from "@/utils/Loading";
import { MdBlock } from "react-icons/md";
import { CiEdit } from "react-icons/ci";
import Link from "next/link";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import { FiSearch } from "react-icons/fi";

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
  isAccountDeactivated?: boolean;
  view: number;
  react: number;
  isApproved: boolean;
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
  search: string;
  // nationality: string;
  // identity: string[];
  // minAge?: string;
  // maxAge?: string;
  // search: string;
  // sortBy: string;
  // eyeColors: string[];
  // hairColors: string[];
  // heights: string[];
};

interface PageProps {
  params: Promise<{ adminId: string }>;
}

const Page: React.FC<PageProps> = ({ params }) => {
  const { adminId } = React.use(params);
  const [users, setUsers] = useState<User[]>([]);
  const [fetching, setFetching] = useState(false);
  const { userData } = useData();
  const [filters, setFilters] = useState<Filters>({
    page: 1,
    limit: 50,
    search: "",
    // identity: [],
    // nationality: "View All",
    // search: "",
    // sortBy: "Sort By",
    // eyeColors: [],
    // hairColors: [],
    // heights: [],
  });
  const [totalPages, setTotalPages] = useState<number>(1);

  const [searchTerm, setSearchTerm] = useState(filters.search);

  useEffect(() => {
    const handler = setTimeout(() => {
      setFilters((prev) => ({
        ...prev,
        search: searchTerm,
        page: 1,
      }));
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);

  useEffect(() => {
    fetchUsers();
  }, [filters]);

  const fetchUsers = async () => {
    if (!userData.token) {
      console.log("You are not authenticated");
      return;
    }

    try {
      setFetching(true);

      const query = new URLSearchParams();

      if (filters.page) query.append("page", String(filters.page));
      if (filters.limit) query.append("limit", String(filters.limit));
      // if (filters.nationality) query.append("nationality", filters.nationality);
      // if (filters.minAge) query.append("minAge", filters.minAge);
      // if (filters.maxAge) query.append("maxAge", filters.maxAge);
      if (filters.search) query.append("search", filters.search);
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
        `${
          process.env.NEXT_PUBLIC_BACKEND_URL
        }/api/admin/users?${query.toString()}`,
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
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setFetching(false);
    }
  };

  const goToPage = (pageNumber: number) => {
    setFilters((prev) => ({ ...prev, page: pageNumber }));
  };

  return (
    <div>
      <div className=" mb-[1rem] ">
        <h3 className=" text-[1.5rem] font-medium *: ">All Users</h3>
      </div>

      <div className=" w-full flex relative max-w-[25rem] ">
        <div className=" absolute h-full flex items-center text-[1.5rem] ">
          <FiSearch className=" text-gray-400 " />
        </div>
        <input
          type="text"
          placeholder="Search by name, username or email"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className=" outline-none w-full bg-transparent text-[1.2rem] pr-3 pl-[2rem] py-2 border-b-2 border-gray-600 "
        />
      </div>

      {fetching ? (
        <div className=" h-[20rem] relative ">
          <FetchLoading />
        </div>
      ) : users.length > 0 ? (
        <UsersTable
          users={users}
          adminId={adminId}
          fetchUsers={fetchUsers}
          filters={filters}
        />
      ) : (
        <div className=" min-h-[20rem] md:text-lg text-[#aaaaaa] flex items-center justify-center ">
          There are no user yet
        </div>
      )}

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
    </div>
  );
};

export default Page;

type ProfilesProps = {
  users: User[];
  adminId: string;
  fetchUsers: () => Promise<void>;
  filters: Filters;
};

interface ApproveResponse {
  success: boolean;
  message: string;
  error?: string;
}

const UsersTable = ({ users, adminId, fetchUsers, filters }: ProfilesProps) => {
  const router = useRouter();
  const { userData } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteUsers, setIsDeleteUsers] = useState(false);
  const [isDeleteAllUsers, setIsDeleteAllUsers] = useState(false);
  const [isDeactiveModalOpen, setIsDeactiveModalOpen] = useState(false);
  const [idForRemove, setIdForRemove] = useState("");
  const [idForDeactive, setIdForDeactive] = useState("");
  // const [searchTerm, setSearchTerm] = useState(filters.search)
  const [toastMessage, setToastMessage] = useState({
    type: "",
    message: "",
  });
  const [deletingUsers, setDeletingUsers] = useState(false);

  const [pageCheckedIds, setPageCheckedIds] = useState<{
    [page: number]: string[];
  }>({});

  const handleCheckboxChange = (id: string) => {
    setPageCheckedIds((prev) => {
      const currentPageIds = prev[filters.page] || [];
      const updatedPageIds = currentPageIds.includes(id)
        ? currentPageIds.filter((userId) => userId !== id)
        : [...currentPageIds, id];

      return { ...prev, [filters.page]: updatedPageIds };
    });
  };

  const handleSelectAllChange = (usersOnPage: { _id: string }[]) => {
    setPageCheckedIds((prev) => {
      const currentPageIds = prev[filters.page] || [];
      const allIds = usersOnPage.map((user) => user._id);

      return {
        ...prev,
        [filters.page]: currentPageIds.length === allIds.length ? [] : allIds,
      };
    });
  };

  const allCheckedIds = Object.values(pageCheckedIds).flat();

  const handleApprove = async (userId: string): Promise<void> => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/approve-user/${userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userData.token}`,
          },
        }
      );

      const data: ApproveResponse = await response.json();

      if (!response.ok) {
        console.error("Approval failed:", data.message || data.error);
        return;
      }

      fetchUsers();
      console.log("User approved:", data.message);
    } catch (error) {
      console.error("An error occurred:", (error as Error).message);
    }
  };

  const handleRemoveUser = async () => {
    if (!userData.token) {
      setToastMessage({
        type: "ERROR",
        message: "You do not authenticate to delete account",
      });
      return;
    }

    if (!idForRemove) {
      setToastMessage({
        type: "ERROR",
        message: "Id is required to remove a user",
      });
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/delete-user/${idForRemove}`,
        {
          method: "DELETE",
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
          message: errorData.message || "Failed to delete user",
        });
        return;
      }

      setToastMessage({
        type: "SUCCESS",
        message: "Account Deleted Successfully!!",
      });
      fetchUsers();
      setIsModalOpen(false);
    } catch (error) {
      console.error("Cancel account deletion error:", error);
      setToastMessage({
        type: "ERROR",
        message: "Failed to delete account",
      });
    }
  };

  const handleDeactiveUser = async () => {
    if (!userData.token) {
      setToastMessage({
        type: "ERROR",
        message: "You do not authenticate to change deactivation status",
      });
      return;
    }

    if (!idForDeactive) {
      setToastMessage({
        type: "ERROR",
        message: "Id is required to change deactivation status",
      });
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/deactive-user/${idForDeactive}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${userData.token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();
      if (!response.ok) {
        setToastMessage({
          type: "ERROR",
          message: data.message || "Failed to change deactive status",
        });
        return;
      }

      setToastMessage({
        type: "SUCCESS",
        message: data.message,
      });
      fetchUsers();
      setIsDeactiveModalOpen(false);
    } catch (error) {
      console.error("account deactivation error:", error);
      setToastMessage({
        type: "ERROR",
        message: "Failed to change deactivation status",
      });
    }
  };

  const handleRemoveMultipleUser = async () => {
    if (!userData.token) {
      setToastMessage({
        type: "ERROR",
        message: "You do not authenticate to delete account",
      });
      return;
    }

    if (allCheckedIds.length <= 0) {
      setToastMessage({
        type: "ERROR",
        message: "To delete have to mark",
      });
      return;
    }

    setDeletingUsers(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/delete-users`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${userData.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ids: allCheckedIds,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        setToastMessage({
          type: "ERROR",
          message: errorData.message || "Failed to delete users",
        });
        return;
      }

      setToastMessage({
        type: "SUCCESS",
        message: "Users Deleted Successfully!!",
      });
      fetchUsers();
    } catch (error) {
      console.error("Cancel users deletion error:", error);
      setToastMessage({
        type: "ERROR",
        message: "Failed to delete users",
      });
    } finally {
      setDeletingUsers(false);
    }
  };

  const handleRemoveAllUsers = async () => {
    if (!userData.token) {
      setToastMessage({
        type: "ERROR",
        message: "You do not authenticate to delete account",
      });
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/delete-all-users`,
        {
          method: "DELETE",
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
          message: errorData.message || "Failed to delete all user",
        });
        return;
      }

      setToastMessage({
        type: "SUCCESS",
        message: "All Users Deleted Successfully!!",
      });
      fetchUsers();
      setIsDeleteAllUsers(false);
    } catch (error) {
      console.error("Failed to delete all users:", error);
      setToastMessage({
        type: "ERROR",
        message: "Failed to delete all users",
      });
    }
  };

  // console.log(searchTerm);

  return (
    <div>
      <div className=" flex items-center gap-3 justify-end text-[#fff] md:mt-0 mt-2 ">
        <div className=" flex items-center gap-2 ">
          {allCheckedIds.length > 0 && (
            <div
              onClick={() => setIsDeleteUsers(true)}
              className=" bg-main hover:bg-main/90 text-black px-7 py-2 rounded-md font-semibold cursor-pointer active:scale-95 transition-all duration-300 ease-in-out "
            >
              Delete {allCheckedIds.length} User
            </div>
          )}
          <div
            onClick={() => setIsDeleteAllUsers(true)}
            className=" bg-main hover:bg-main/90 px-7 py-2 text-black rounded-md font-semibold cursor-pointer active:scale-95 transition-all duration-300 ease-in-out "
          >
            Delete All User
          </div>
        </div>
      </div>

      <div className="overflow-x-auto table-scrollbar ">
        <table className=" w-full mx-auto my-6">
          <thead>
            <tr className="bg-[#D6BFA7] px-3 text-[#202020] border-none ">
              <th className="py-3 px-3 text-left whitespace-nowrap border-b flex items-center gap-2">
                <input
                  type="checkbox"
                  name=""
                  id=""
                  className=" scale-125 "
                  checked={
                    pageCheckedIds[filters.page]?.length === users.length &&
                    users.length > 0
                  }
                  onChange={() => handleSelectAllChange(users)}
                  onClick={(e) => e.stopPropagation()}
                />
                Img & Name
              </th>
              <th className="py-3 px-3 text-center whitespace-nowrap border-b">
                Email
              </th>
              <th className="py-3 px-3 text-center whitespace-nowrap border-b">
                Nationality
              </th>
              <th className="py-3 px-3 text-center whitespace-nowrap border-b">
                Identity
              </th>
              <th className="py-3 px-3 text-center whitespace-nowrap border-b">
                Age
              </th>
              <th className="py-3 px-3 text-center whitespace-nowrap border-b">
                View
              </th>
              <th className="py-3 px-3 text-center whitespace-nowrap border-b">
                Status
              </th>
              <th className="py-3 pl-3 pr-10 text-end whitespace-nowrap border-b">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {/* <span className=" absolute top-0 h-full flex items-center left-[12rem] md:left-[6rem] text-[3rem] font-semibold text-white/20 ">{idx+1}</span> */}
            {users.map((user, idx) => (
              <tr
                onClick={() => {
                  router.push(`/admin-panel/${adminId}/all-users/${user._id}`);
                }}
                key={idx}
                className=" relative hover:bg-[#D6BFA7]/20 cursor-pointer transition duration-300 border-b border-[#5f554a] "
              >
                <td className="pt-3 pb-2 px-2 whitespace-nowrap text-left flex items-center gap-2 ">
                  <input
                    type="checkbox"
                    name=""
                    id=""
                    className=" scale-125 "
                    checked={
                      pageCheckedIds[filters.page]?.includes(user._id) || false
                    }
                    onChange={() => handleCheckboxChange(user._id)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className=" relative w-[3rem] h-[3rem] ">
                    <Image
                      src={user.profileImg || ProfileImg1}
                      fill
                      alt="Category Icon"
                      className=" object-cover border-2 bg-[#D6BFA7]/50 border-[#D6BFA7] rounded-full "
                    />
                  </div>
                  {(filters.page - 1) * filters.limit + (idx + 1)}.{" "}
                  {user?.userName || "username"}
                </td>
                <td className="py-3 px-2 whitespace-nowrap text-center">
                  {user?.email || "N/A"}
                </td>
                <td className="py-3 px-2 whitespace-nowrap text-center">
                  {user?.nationality || "N/A"}
                </td>
                <td className="py-3 px-2 whitespace-nowrap text-center">
                  {user?.identity || "N/A"}
                </td>
                <td className="py-3 px-2 whitespace-nowrap text-center">
                  {user?.age || "N/A"}
                </td>
                <td className="py-3 px-2 whitespace-nowrap text-center">
                  {user?.view}
                </td>
                <td className={`  py-3 px-2 whitespace-nowrap text-center `}>
                  <div
                    onClick={(e) => {
                      e.stopPropagation(); //
                      handleApprove(user._id);
                    }}
                    className={` text-[1.5rem] ${
                      user.isApproved ? "text-green-500 " : "text-gray-600"
                    } p-3 rounded-full w-fit mx-auto bg-[#D6BFA7]/20 hover:text-green-500 cursor-pointer `}
                  >
                    <GiCheckMark />
                  </div>
                </td>
                <td className=" py-3 ">
                  <div className=" flex justify-end items-center pr-3 gap-1 ">
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setIdForRemove(user._id);
                        setIsModalOpen(true);
                      }}
                      className=" p-3 rounded-full bg-[#D6BFA7]/10 hover:bg-[#D6BFA7] hover:text-[#000] transition-colors duration-300 ease-in-out "
                    >
                      <IoPersonRemoveOutline className=" text-[1.4rem] cursor-pointer " />
                    </div>
                    <Link
                      href={`/admin-panel/${adminId}/all-users/${user._id}/update`}
                      onClick={(e) => e.stopPropagation()}
                      className=" p-3 rounded-full bg-[#D6BFA7]/10 hover:bg-[#D6BFA7] hover:text-[#000] transition-colors duration-300 ease-in-out "
                    >
                      <CiEdit className=" text-[1.4rem] cursor-pointer " />
                    </Link>
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setIdForDeactive(user._id);
                        setIsDeactiveModalOpen(true);
                      }}
                      className={` p-3 rounded-full  hover:bg-[#D6BFA7] hover:text-[#000] transition-colors duration-300 ease-in-out ${
                        user.isAccountDeactivated
                          ? "bg-[#D6BFA7] text-[#000]"
                          : "bg-[#D6BFA7]/10 text-[#fff]"
                      } `}
                    >
                      <MdBlock className=" text-[1.4rem] cursor-pointer " />
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {toastMessage.type === "ERROR" && toastMessage.message && (
          <p className=" text-red-500 text-sm ">{toastMessage.message}</p>
        )}

        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
            <div className="bg-[#e6ddd4] p-6 rounded-lg shadow-lg w-full max-w-md relative">
              {/* Close (X) Button */}
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-2 right-2 text-gray-600 hover:text-black"
              >
                <IoClose size={24} />
              </button>

              <h2 className="text-lg font-medium my-4 text-[#000] ">
                Are you sure you want to delete this user?
              </h2>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-[#D6BFA7]/50 text-gray-800 rounded hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRemoveUser}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {isDeleteAllUsers && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
            <div className="bg-[#e6ddd4] p-6 rounded-lg shadow-lg w-full max-w-md relative">
              {/* Close (X) Button */}
              <button
                onClick={() => setIsDeleteAllUsers(false)}
                className="absolute top-2 right-2 text-gray-600 hover:text-black"
              >
                <IoClose size={24} />
              </button>

              <h2 className="text-lg font-medium my-4 text-[#000] ">
                Are you sure you want to delete all users?
              </h2>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setIsDeleteAllUsers(false)}
                  className="px-4 py-2 bg-[#D6BFA7]/50 text-gray-800 rounded hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRemoveAllUsers}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {isDeleteUsers && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
            <div className="bg-[#e6ddd4] p-6 rounded-lg shadow-lg w-full max-w-md relative">
              {/* Close (X) Button */}
              <button
                onClick={() => setIsDeleteUsers(false)}
                className="absolute top-2 right-2 text-gray-600 hover:text-black"
              >
                <IoClose size={24} />
              </button>

              <h2 className="text-lg font-medium my-4 text-[#000] ">
                Are you sure you want to delete {allCheckedIds.length} user?
              </h2>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setIsDeleteUsers(false)}
                  className="px-4 py-2 bg-[#D6BFA7]/50 text-gray-800 rounded hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRemoveMultipleUser}
                  className=" relative w-[8rem] h-[2.5rem] bg-red-600 text-white text-center rounded hover:bg-red-700"
                >
                  {deletingUsers ? <ButtonLoading /> : "Yes, Delete"}
                </button>
              </div>
            </div>
          </div>
        )}

        {isDeactiveModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
            <div className="bg-[#e6ddd4] p-6 rounded-lg shadow-lg w-full max-w-[30rem] relative">
              {/* Close (X) Button */}
              <button
                onClick={() => setIsDeactiveModalOpen(false)}
                className="absolute top-2 right-2 text-gray-600 hover:text-black"
              >
                <IoClose size={24} />
              </button>

              <h4 className="text-lg font-medium my-4 text-[#000] ">
                Confirm changing this user deactivation status?
              </h4>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setIsDeactiveModalOpen(false)}
                  className="px-4 py-2 bg-[#D6BFA7]/50 text-gray-800 rounded hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeactiveUser}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Change
                </button>
              </div>
            </div>
          </div>
        )}

        {/* <TransactionPagination /> */}
      </div>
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
