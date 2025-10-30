import Content from "./Content";
import { IoArrowBackSharp } from "react-icons/io5";
import Link from "next/link";

const getUser = async (userId) => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/${userId}`,
    {
      cache: "no-store",
    }
  );

  if (!res.ok) {
    console.error("Failed to fetch user");
    return null;
  }

  return res.json();
};

const Page = async ({ params }) => {
  const { adminId, userId } = await params;

  const { user } = await getUser(userId);

  // console.log(user);

  return (
    <div>
      <Link
        href={`/admin-panel/${adminId}/all-users`}
        className=" p-3 rounded-full text-[#fff] bg-[#D6BFA7]/10 text-[1.4rem] block w-fit "
      >
        <IoArrowBackSharp />
      </Link>
      <Content user={user} />
    </div>
  );
};

export default Page;
