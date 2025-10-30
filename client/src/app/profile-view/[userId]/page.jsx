"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Content from "./Content";
import { PageLoading } from "@/utils/Loading";

const Page = () => {
  const { userId } = useParams();
  const [user, setUser] = useState(null);

  const getUser = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/${userId}`,
        {
          cache: "no-store",
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch user");
      }

      const data = await res.json();
      setUser(data.user);
    } catch (err) {
      console.error(err);
    }
  };
  useEffect(() => {

    if (userId) getUser();
  }, [userId]);

  if (!user) return <div>
    <PageLoading />
  </div>;

  return (
    <div>
      <Content user={user} getUser={getUser} />
    </div>
  );
};

export default Page;
