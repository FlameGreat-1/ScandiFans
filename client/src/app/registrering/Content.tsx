"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { BsFillSignIntersectionSideFill } from "react-icons/bs";
import { MdArrowForwardIos } from "react-icons/md";
import StepsIcon from "@/assets/StepsIcon.png";
import Image from "next/image";
import { RiArrowGoBackFill } from "react-icons/ri";
import { useData } from "@/context/Context";
import { IoRocketOutline } from "react-icons/io5";
import Logo from "@/assets/Logo.png";
import { ButtonLoading } from "@/utils/Loading";

const Page = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const searchParams = useSearchParams();
  const [isMounted, setIsMounted] = useState(true);
  const { userData } = useData();
  const [isLoading, setIsLoading] = useState(false);
  const value = searchParams.get("query");
  const valueOfEmail = searchParams.get("email");
  const router = useRouter();

  useEffect(() => {
    setIsMounted(false);
  });

  const isValidEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);

    if (value.length === 0) {
      setError(""); // Remove error if input is empty
    } else if (!isValidEmail(value)) {
      setError("Please enter a valid email address.");
    } else {
      setError("");
    }
  };

  const handleSubmit = async () => {
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");

    try {
      setIsLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/check-user`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        setIsLoading(false);
        return;
      }

      if (!data.success && data.message === "User already exist") {
        setError(data.message); // Show user exist message
        setIsLoading(false);
        return;
      }

      // Redirect after success
      router.push("/registrering?query=steps");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isMounted) {
    return null;
  }

  return (
    <div className=" bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] min-h-screen h-full text-[#fff] ">
      <div className=" max-w-[1400px] mx-auto h-full px-3 ">
        <div className=" fixed left-0 top-0 w-full bg-gradient-to-r from-[#1B0206] to-[#2C040B] ">
          <div className=" max-w-[1400px] mx-auto px-3 h-[5rem] flex items-center justify-between  ">
            <Link href={`/`} className=" text-[2rem] ">
              <Image
                src={Logo}
                alt="Logo"
                className=" w-[10rem] object-contain "
              />
            </Link>
            {/* <div className="p-[2px] rounded-lg bg-gradient-to-r from-[#4ED7F1] to-gray-600">
            <Link
              href={`/loggin`}
              className="flex items-center gap-2 bg-white dark:bg-black rounded-lg px-8 py-2 text-[1.1rem] text-[#bebebe] "
            >
              <BsFillSignIntersectionSideFill className=" text-[1.3rem] " />
              <span>Sign In</span>
            </Link>
          </div> */}
            <Link
              href={`/loggin`}
              className="flex items-center gap-2 border-2 border-[#D6BFA7] text-[#D6BFA7] transition-colors duration-300 ease-in-out rounded-lg px-8 py-2 text-[1.1rem]  "
            >
              <BsFillSignIntersectionSideFill className=" text-[1.3rem] " />
              <span>Login</span>
            </Link>
          </div>
        </div>

        <div className=" h-[calc(100vh-5rem)] flex items-center justify-center ">
          {userData && userData?.email ? (
            <AccountCreated userData={userData} />
          ) : value === "steps" ? (
            <Steps email={email} />
          ) : value === "password" && valueOfEmail ? (
            <Step1 email={valueOfEmail} />
          ) : (
            <div className=" text-center max-w-[55rem] space-y-2 ">
              <div className="  space-y-2 ">
                <h2 className=" text-[2rem] md:text-[2.5rem] lg:text-[3.5rem] font-semibold leading-tight ">
                  Boost your profile with ScandiFans Promotion Packages
                </h2>
                <h4 className=" text-[1.3rem] md:text-[1.5rem] lg:text-[1.7rem] text-[#cac8c6] ">
                  Start from 449 Nok
                </h4>
              </div>

              <div className=" py-[2rem] flex justify-center ">
                <IoRocketOutline className=" text-[3rem] md:text-[4rem] animate-rocket text-[#D6BFA7] " />
              </div>

              <div className=" space-y-3 ">
                <h4 className=" text-[1.1rem] md:text-[1.3rem] ">
                  Ready to Promote your profile? Enter your email to create your
                  membership.
                </h4>
                <div className=" text-[1.4rem] flex items-center gap-2 mx-auto h-[3.5rem] md:flex-row flex-col ">
                  <input
                    type="email"
                    value={email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    className=" h-[3.3rem] px-4 bg-transparent border-2 border-[#bdbdbd] rounded-md outline-none w-full "
                    name=""
                    id=""
                  />
                  <div
                    onClick={handleSubmit}
                    className=" group relative h-[3.3rem] bg-[#D6BFA7] text-[#000] hover:bg-[#fff] transition-colors duration-300 ease-in-out w-full md:w-[18rem] rounded-md cursor-pointer "
                  >
                    {isLoading ? (
                      <ButtonLoading />
                    ) : (
                      <div className=" h-full flex items-center justify-center gap-2 ">
                        <span className=" text-nowrap ">Get Started</span>
                        <MdArrowForwardIos className=" mt-[2px] group-hover:translate-x-2 transition-all duration-300 ease-in-out " />
                      </div>
                    )}
                  </div>
                </div>
                {error && (
                  <p className="text-red-500 text-left text-sm">{error}</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Page;

// interface UserData {
//   id?: string;
//   [key: string]: any;
// }

interface UserData {
  id?: string;
  email?: string;
  isPlanActive?: boolean;
  [key: string]: unknown;
}

interface AccountCreatedProps {
  userData: UserData;
}

const AccountCreated = ({ userData }: AccountCreatedProps) => {
  return (
    <div>
      <div className=" text-[1.2rem] text-[#d1d1d1] font-semibold ">
        Step 1 of 3
      </div>
      <h2 className=" text-[2.5rem] font-bold max-w-[35rem] leading-tight mt-[.5rem] mb-[1.5rem] ">
        Account Created
      </h2>
      <div className=" text-[1.3rem] ">
        <p>Use this email to access your account:</p>
        <p>{userData?.email}</p>
      </div>
      <div className=" mt-[2rem] ">
        {userData?.isPlanActive ? (
          <Link
            href={`/`}
            className=" bg-[#D6BFA7] text-[#000] px-16 py-2 rounded-md w-fit font-medium text-[1.1rem] mx-auto cursor-pointer "
          >
            Home
          </Link>
        ) : (
          <Link
            href={`/planer?query=overview`}
            className=" bg-[#D6BFA7] text-[#000] px-16 py-2 rounded-md w-fit font-medium text-[1.1rem] mx-auto cursor-pointer "
          >
            Next
          </Link>
        )}
      </div>
    </div>
  );
};

const Steps = ({ email }: { email: string }) => {
  return (
    <div>
      <div>
        <Image
          src={StepsIcon}
          alt="Steps icon"
          className=" w-[13rem] mx-auto object-contain "
        />
      </div>
      <div className=" max-w-[35rem] text-center mx-auto mt-[2rem] ">
        <h3 className=" text-[2rem] lg:text-[3rem] font-bold leading-tight ">
          Finish setting up your account with 3 steps
        </h3>
        <div className=" text-[1.3rem] md:text-[1.5rem] text-[#cccccc] mt-[1rem] ">
          <p>Scandify is personalized for you.</p>
          <p>Complete all the steps to promote your profile</p>
        </div>
        <div className=" mt-[2rem] ">
          <Link
            href={`/registrering?query=password&email=${encodeURIComponent(
              email
            )}`}
            className=" bg-[#D6BFA7] border-2 border-[#D6BFA7] text-[#000] hover:bg-[#fff] hover:border-[#fff] transition-colors duration-300 ease-in-out px-16 py-2 rounded-md w-fit font-medium text-[1.1rem] mx-auto cursor-pointer "
          >
            Next
          </Link>
        </div>
      </div>
    </div>
  );
};

const Step1 = ({ email }: { email: string }) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { setUserData } = useData();

  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const validatePassword = (password: string) => {
    const minLength = /^.{8,}$/;
    const hasNumber = /\d/;
    const hasUppercase = /[A-Z]/;
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/;

    if (!minLength.test(password))
      return "Password must be at least 8 characters long.";
    if (!hasUppercase.test(password))
      return "Password must include at least one uppercase letter.";
    if (!hasNumber.test(password))
      return "Password must include at least one number.";
    if (!hasSpecialChar.test(password))
      return "Password must include at least one special character.";
    return "";
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    const validationError = validatePassword(password);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");

    try {
      setError("");
      setLoading(true);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }
      setError("");
      setLoading(false);
      setIsSuccess(true);
      setTimeout(() => {
        // setUserData({
        //   ...data?.user,
        //   token: data?.token,
        // });
        const { _id, email, role, userName, isPlanActive } = data?.user || {};
        const token = data?.token;

        setUserData({
          _id,
          email,
          token,
          role,
          userName,
          isPlanActive,
        });
        router.push("/planer?query=overview");
      }, 1000);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className=" text-[1.4rem] text-[#d1d1d1] font-semibold ">
        Step 1 of 3
      </div>
      <h2 className=" text-[2rem] lg:text-[3rem] font-bold max-w-[35rem] leading-tight mt-[.5rem] mb-[1.5rem] ">
        Create a password to start your membership
      </h2>
      <div className=" text-[1.3rem] lg:text-[1.5rem] ">
        <p>You&apos;re almost there! Just a couple more steps to go.</p>
        <p>Don&apos;t worry — we&apos;ll keep it quick!</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className=" mt-[2rem] max-w-[30rem] space-y-4 "
      >
        <input
          type="text"
          placeholder="Enter email"
          name=""
          className=" border border-[#585858] rounded-md outline-none bg-transparent py-2 px-3 w-full text-[1.1rem] "
          value={email}
          disabled
        />
        <div>
          <input
            type="password"
            placeholder="Enter Password"
            className="border border-[#585858] rounded-md outline-none bg-transparent py-2 px-3 w-full text-[1.1rem]"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="text-sm text-gray-400 mt-1">
            Password must be at least 8 characters and include an uppercase
            letter, lowercase letter, number, and special character.
          </p>
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        {isSuccess && (
          <p className="text-green-500 text-sm">
            User Registered Successfully!!
          </p>
        )}

        <div className=" pt-[1rem] w-full ">
          <button className="  relative w-full flex items-center justify-center h-[2.7rem] rounded-md px-10 bg-[#D6BFA7] text-[#000] font-medium text-[1.1rem] transition-all duration-300 ease-in-out ">
            {loading ? <ButtonLoading /> : "Next"}
          </button>
          <div className=" mt-[1rem] ">
            <Link
              href={`/registrering?query=steps`}
              className=" text-[1.2rem] border-b pr-2 text-[#b8b8b8] font-medium flex items-center gap-2 w-fit "
            >
              <span>Back</span>
              <RiArrowGoBackFill className=" mt-1 " />
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
};
