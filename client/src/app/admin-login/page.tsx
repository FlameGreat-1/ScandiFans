"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useData } from "@/context/Context";
import { ButtonLoading } from "@/utils/Loading";

export default function Page() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false)
  const [toastMessage, setToastMessage] = useState({
    type: "",
    message: "",
  });
  const router = useRouter();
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
      setToastMessage({
        type: "ERROR",
        message: "Please enter a valid email address.",
      });
      return;
    }

    const validationError = validatePassword(password);
    if (validationError) {
      setToastMessage({
        type: "ERROR",
        message: validationError,
      });
      return;
    }

    setToastMessage({
      type: "",
      message: "",
    });

    try {
      setIsLoading(true)

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/login`,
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
        setToastMessage({
          type: "ERROR",
          message: data.error || "Something went wrong",
        });
        return;
      }

      // console.log(data);

      setIsLoading(false)
      setIsSuccess(true)
      setTimeout(() => {
        setUserData({
          ...data?.user,
          token: data?.token,
        });
        router.push(`/admin-panel/${data?.user?._id}`);
      }, 1000);
    } catch (err: unknown) {
      let message = "Something went wrong";

      if (err instanceof Error) {
        message = err.message;
      }

      setToastMessage({
        type: "ERROR",
        message,
      });
    } finally {
      setIsLoading(false)
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] px-4 font-Georama">
      <div className="w-full max-w-md bg-[#D6BFA7]/10 p-8 rounded-2xl shadow-[0_1px_20px_#2C040B,0_-1px_20px_#2C040B,1px_0px_20px_#2C040B,-1px_0px_20px_#2C040B]">
        <h2 className="text-white text-2xl font-semibold text-center mb-6">
          Admin Login
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-300">Email*</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mt-1 p-3 bg-[#D6BFA7]/10 text-white rounded-lg focus:ring-2 focus:ring-[#D6BFA7] transition-all duration-300 ease-out outline-none"
              placeholder="Enter your email"
              required
            />
          </div>
          <div>
            <label className="block text-gray-300">Password*</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mt-1 p-3 bg-[#D6BFA7]/10 text-white rounded-lg focus:ring-2 focus:ring-[#D6BFA7] transition-all duration-300 ease-out outline-none"
              placeholder="Enter your password"
              required
            />
          </div>
          {
                isSuccess && <p className=" text-green-500 text-sm mt-2 ">Admin Login Successfully!!</p>
              }
          <div className="pt-5">
            <button className="w-full relative shadow-inner h-[3rem] bg-[#D6BFA7] text-[#000] hover:bg-[#fff] transition-colors duration-300 ease-in-out rounded-lg font-medium ">
              {isLoading ? <ButtonLoading /> : 
                "Login"
              }
            </button>
          </div>
          {toastMessage.type && toastMessage.message && (
            <p
              className={` text-sm ${
                toastMessage.type === "ERROR"
                  ? "text-red-500"
                  : "text-green-500"
              } `}
            >
              {toastMessage.message}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
