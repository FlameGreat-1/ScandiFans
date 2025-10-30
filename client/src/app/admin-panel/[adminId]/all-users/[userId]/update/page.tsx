"use client";

import { useData } from "@/context/Context";
import { uploadFile, uploadVideo } from "@/utils/imageUpload";
import { ButtonLoading, FetchLoading } from "@/utils/Loading";
import Image from "next/image";
import React, { use, useEffect, useRef, useState } from "react";
import { FaMinus, FaPlus, FaRegHeart, FaXmark } from "react-icons/fa6";
import ProfileImg from "@/assets/ProfileImg.png";
import { IoIosArrowDown } from "react-icons/io";
import { RiSave2Line } from "react-icons/ri";
import { FiVideo } from "react-icons/fi";
import { AiOutlineCamera } from "react-icons/ai";
import { RxCross2 } from "react-icons/rx";
import { SlCloudUpload } from "react-icons/sl";
import Link from "next/link";
import { IoArrowBackSharp } from "react-icons/io5";

interface PageProps {
  params: Promise<{ adminId: string; userId: string }>;
}

interface OnlyFansInfo {
  video: number | null;
  img: number | null;
  react: number | null;
  imgs?: string[];
  videos?: string;
}

interface FormDataType {
  description: string;
  email: string;
  password: string;
  profileImg: string;
  userName: string;
  name: string;
  identity: string;
  age: number | null;
  nationality: string;
  eyeColor: string;
  hairColor: string;
  height: string;
  view: number;
  react: number;
  remainingDays: number;
  onlyFansInfo: OnlyFansInfo;
}

const Page = ({ params }: PageProps) => {
  const { adminId, userId } = use(params);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [fetchingError, setFetchingError] = useState("");
  const [formData, setFormData] = useState<FormDataType>({
    description: "",
    email: "",
    password: "",
    profileImg: "",
    userName: "",
    name: "",
    identity: "Select Identity",
    age: null as number | null,
    nationality: "Select Nationality",
    eyeColor: "Select Color",
    hairColor: "Select Color",
    height: "Select Height",
    view: 0,
    react: 0,
    remainingDays: 0,
    onlyFansInfo: {
      video: null as number | null,
      img: null as number | null,
      react: null as number | null,
      imgs: [] as string[],
      videos: "",
    },
  });

  const { userData } = useData();
  const [toastMessage, setToastMessage] = useState({
    type: "",
    message: "",
  });

  useEffect(() => {
    const getUser = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/get-user/${userId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${userData.token}`, // ← include your token here
            },
          }
        );
        if (!res.ok) {
          throw new Error("Failed to fetch user");
        }
        const data = await res.json();

        setFormData({
          description: data.user.description || "",
          email: data.user.email || "",
          password: data.user.password || "",
          profileImg: data.user.profileImg || "",
          userName: data.user.userName || "",
          name: data.user.name || "",
          identity: data.user.identity || "Select Identity",
          age: data.user.age ?? null,
          nationality: data.user.nationality || "Select Nationality",
          eyeColor: data.user.eyeColor || "Select Color",
          hairColor: data.user.hairColor || "Select Color",
          height: data.user.height || "Select Height",
          view: data.user.view || 0,
          react: data.user.react || 0,
          remainingDays: data.user.remainingDays || 0,
          onlyFansInfo: {
            video: data.user.onlyFansInfo?.video ?? null,
            img: data.user.onlyFansInfo?.img ?? null,
            react: data.user.onlyFansInfo?.react ?? null,
            imgs: data.user.onlyFansInfo?.imgs ?? [],
            videos: data.user.onlyFansInfo?.videos ?? "",
          },
        });
      } catch (err: unknown) {
        console.error(err);

        if (err instanceof Error) {
          setFetchingError(err.message);
        } else {
          setFetchingError("Unknown error");
        }
      } finally {
        setFetchLoading(false);
      }
    };

    if(userData.token){
      getUser();
    }
  }, [userId, userData]);

  const handleSubmit = async () =>
    // e: React.FormEvent<HTMLFormElement | HTMLTextAreaElement>
    {
      // e.preventDefault();

      if (!userData.token) {
        setToastMessage({
          type: "ERROR",
          message: "Something went wrong!!",
        });
        return;
      }

      // if (!formData.email || !formData.password) {
      //   setToastMessage({
      //     type: "ERROR",
      //     message: "Email and password is required!!",
      //   });
      //   return;
      // }

      setIsLoading(true);

      // const payload: { [key: string]: any } = {};

      const payload: Record<string, unknown> = {};

      if (formData.profileImg?.trim())
        payload.profileImg = formData.profileImg.trim();
      if (formData.description?.trim())
        payload.description = formData.description.trim();
      if (formData.userName?.trim())
        payload.userName = formData.userName.trim();
      if (formData.name?.trim()) payload.name = formData.name.trim();
      if (formData.email?.trim()) payload.email = formData.email.trim();
      if (formData.password?.trim())
        payload.password = formData.password.trim();
      if (formData.identity && formData.identity !== "Select Identity")
        payload.identity = formData.identity;
      if (formData.nationality && formData.nationality !== "Select Nationality")
        payload.nationality = formData.nationality;
      if (formData.eyeColor && formData.eyeColor !== "Select Color")
        payload.eyeColor = formData.eyeColor;
      if (formData.hairColor && formData.hairColor !== "Select Color")
        payload.hairColor = formData.hairColor;
      if (formData.height && formData.height !== "Select Height")
        payload.height = formData.height;

      if (typeof formData.age === "number" && !isNaN(formData.age)) {
        payload.age = formData.age;
      } else if (typeof formData.age === "string") {
        const ageNum = Number(formData.age);
        if (!isNaN(ageNum)) {
          payload.age = ageNum;
        }
      }

      const onlyFans: Record<string, unknown> = {};

      const isValidNumber = (val: number | null): val is number =>
        typeof val === "number" && !isNaN(val);

      if (isValidNumber(formData.onlyFansInfo.video)) {
        onlyFans.video = formData.onlyFansInfo.video;
      }

      if (isValidNumber(formData.onlyFansInfo.img)) {
        onlyFans.img = formData.onlyFansInfo.img;
      }

      if (isValidNumber(formData.onlyFansInfo.react)) {
        onlyFans.react = formData.onlyFansInfo.react;
      }

      if (
        formData.onlyFansInfo.imgs !== undefined &&
        Array.isArray(formData.onlyFansInfo.imgs) &&
        formData.onlyFansInfo.imgs.length > 0
      ) {
        onlyFans.imgs = formData.onlyFansInfo.imgs;
      }

      if (
        formData.onlyFansInfo.videos !== undefined &&
        typeof formData.onlyFansInfo.videos === "string" &&
        formData.onlyFansInfo.videos.trim() !== ""
      ) {
        onlyFans.videos = formData.onlyFansInfo.videos;
      }

      if (Object.keys(onlyFans).length > 0) {
        payload.onlyFansInfo = onlyFans;
      }

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/update-user/${userId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${userData.token}`,
            },
            body: JSON.stringify(payload),
          }
        );

        const data = await res.json();

        if (res.ok) {
          // console.log("User updated:", data.user);
          setToastMessage({
            type: "SUCCESS",
            message: "User Updated Successfully!!",
          });
          // setFormData({
          //   description: "",
          //   email: "",
          //   password: "",
          //   profileImg: "",
          //   userName: "",
          //   name: "",
          //   identity: "Select Identity",
          //   age: null,
          //   nationality: "Select Nationality",
          //   eyeColor: "Select Color",
          //   hairColor: "Select Color",
          //   height: "Select Height",
          //   view: 0,
          //   react: 0,
          //   remainingDays: 0,
          //   onlyFansInfo: {
          //     video: null,
          //     img: null,
          //     react: null,
          //     imgs: [],
          //     videos: "",
          //   },
          // });
          setTimeout(() => {
            setToastMessage({
              type: "",
              message: "",
            });
          }, 3000);
          // setIsChanged(false);
        } else {
          console.error("User update failed:", data.message);
          setToastMessage({
            type: "ERROR",
            message: data.message || "Failed to update user!!",
          });
        }
      } catch (error) {
        console.error("Error submitting form:", error);
        setToastMessage({
          type: "ERROR",
          message: "Failed to update user!!",
        });
      } finally {
        setIsLoading(false);
      }
    };

  // console.log(formData);

  if(fetchLoading){
    return(
      <div className=" h-[20rem] relative ">
        <FetchLoading />
      </div>
    )
  }
  if(fetchingError){
    return(
      <div className=" h-[20rem] flex items-center justify-center ">
        <p>{fetchingError}</p>
      </div>
    )
  }

  return (
    <div className=" w-full pb-[2rem] ">
      <Link
              href={`/admin-panel/${adminId}/all-users`}
              className=" p-3 rounded-full text-[#fff] bg-[#D6BFA7]/10 text-[1.4rem] block w-fit mb-[1rem] "
            >
              <IoArrowBackSharp />
            </Link>
      <ImageSelector formData={formData} setFormData={setFormData} />
      <Details formData={formData} setFormData={setFormData} />
      <OnlyFansInfo formData={formData} setFormData={setFormData} />

      <div className="  fixed bottom-0 right-0 z-50 space-y-3 bg-gradient-to-r from-[#1B0206] to-[#2C040B] px-3 pb-3 ">
        <div className=" flex justify-end  ">
          {toastMessage && toastMessage.type && toastMessage.message && (
            <p
              className={` ${
                toastMessage.type === "ERROR"
                  ? "text-red-500"
                  : "text-green-500"
              } text-sm `}
            >
              {toastMessage.message}
            </p>
          )}
        </div>

        <div
          onClick={handleSubmit}
          className=" relative  cursor-pointer h-[2.7rem] bg-[#D6BFA7] text-[#000] w-[9rem] rounded-md font-medium "
        >
          {isLoading ? (
            <ButtonLoading />
          ) : (
            <div className="  flex items-center justify-center h-full gap-2 text-lg ">
              <RiSave2Line className=" text-[1.2rem] " />
              <span>Save</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Page;

interface DataProps {
  formData: FormDataType;
  setFormData: React.Dispatch<React.SetStateAction<FormDataType>>;
}

const ImageSelector: React.FC<DataProps> = ({ formData, setFormData }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;
    const maxSize = 5 * 1024 * 1024;

    if (selectedFile) {
      if (selectedFile.size <= maxSize) {
        setError("");
        setLoading(true);

        try {
          const uploadedUrl = await uploadFile(selectedFile);
          if (uploadedUrl) {
            setFormData({
              ...formData,
              profileImg: uploadedUrl,
            });
          } else {
            setError("Failed to upload file to Cloudinary.");
          }
        } catch (error) {
          console.error("Upload error:", error);
          setError("An error occurred while uploading the file.");
        } finally {
          setLoading(false);
        }
      } else {
        setError("File size must be less than 5 MB.");
      }
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className=" flex gap-10 lg:flex-row flex-col ">
      <div className=" max-w-[20rem] lg:mx-0 mx-auto w-full ">
        <div className=" relative bg-gradient-to-tr from-black to-[#800020] rounded-lg ">
          {loading && <FetchLoading />}
          <div
            onClick={() => {
              setFormData({
                ...formData,
                profileImg: "",
              });
            }}
            className={` ${
              loading ? "hidden" : ""
            } cursor-pointer absolute right-3 top-3 p-2 z-40 shadow-inner bg-[#7c6f61] rounded-full text-[#fff] w-fit text-[1.5rem] `}
          >
            <FaXmark />
          </div>

          <div className=" w-full h-[18rem] md:h-[15rem] lg:h-[17rem] relative rounded-lg ">
            <Image
              src={formData.profileImg || ProfileImg}
              alt="ProfileImg"
              fill
              className=" w-full h-full object-cover rounded-lg "
            />
          </div>
        </div>

        {error && <p className={` mt-1 text-red-500 `}>{error}</p>}

        <div className=" mt-2 p-2 bg-[#D6BFA7]/80 rounded-md ">
          <div
            onClick={() => document.getElementById("profileImgClick")?.click()}
            className=" bg-[#D6BFA7] text-[#000] rounded-md cursor-pointer text-[1rem]  font-medium text-center py-2 "
          >
            Upload Photo
            <input
              id="profileImgClick"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>
        </div>
      </div>

      <div className=" flex-1 w-full ">
        <h3 className=" text-[1.2rem] ">About User</h3>

        <div className=" mt-[2rem] w-full space-y-2 ">
          <label htmlFor="">Biographical Info</label>
          <textarea
            name="description"
            // rows={8}
            value={formData.description}
            onChange={handleChange}
            className=" scrollbar-hidden lg:min-h-[15rem] min-h-[10rem] p-[.7rem] outline-none border-2 border-[#D6BFA7] bg-transparent w-full rounded-md text-[#d3cdcd] "
          ></textarea>
        </div>
      </div>
    </div>
  );
};

const Details: React.FC<DataProps> = ({ formData, setFormData }) => {
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    // setIsChanged(true);
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div>
      <h3 className=" mt-[3rem] text-[1.2rem] ">Personal Information</h3>

      <div className=" mt-[2rem] w-full space-y-8 relative pb-[2rem] ">
        <div className=" flex gap-2 w-full ">
          <div className=" space-y-2 w-full ">
            <label htmlFor="" className=" text-gray-200 ">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className=" w-full px-3 py-2 border-2 border-[#D6BFA7] rounded-md outline-none bg-transparent "
              placeholder="Enter your full name"
            />
          </div>
        </div>
        <div className=" flex gap-2 w-full ">
          <div className=" space-y-2 w-full ">
            <label htmlFor="" className=" text-gray-200 ">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className=" w-full px-3 py-2 border-2 border-[#D6BFA7] rounded-md outline-none bg-transparent "
              placeholder="Enter email"
            />
          </div>
          <div className=" space-y-2 w-full ">
            <label htmlFor="" className=" text-gray-200 ">
              Passowrd
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className=" w-full px-3 py-2 border-2 border-[#D6BFA7] rounded-md outline-none bg-transparent "
              placeholder="Enter password"
            />
          </div>
        </div>
        {/* <div className=" flex gap-2 w-full ">
          <div className=" space-y-2 w-full ">
            <label htmlFor="" className=" text-gray-200 ">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              disabled
              className=" w-full px-3 py-2 border-2 border-[#D6BFA7] rounded-md outline-none bg-transparent "
              placeholder="Enter email"
            />
          </div>
          
        </div> */}
        <div className=" flex gap-2 w-full ">
          <div className=" space-y-2 w-full ">
            <label htmlFor="" className=" text-gray-200 ">
              Age
            </label>
            <input
              type="number"
              name="age"
              value={formData.age ?? ""}
              onChange={handleChange}
              className=" w-full px-3 py-2 border-2 border-[#D6BFA7] rounded-md outline-none bg-transparent "
              placeholder="Enter your age"
            />
          </div>
          <CountrySelector
            formData={formData}
            setFormData={setFormData}
            // setIsChanged={setIsChanged}
          />
        </div>

        <div className=" flex gap-2 w-full ">
          <EyeColorSelector
            formData={formData}
            setFormData={setFormData}
            // setIsChanged={setIsChanged}
          />
          <HairColorSelector
            formData={formData}
            setFormData={setFormData}
            // setIsChanged={setIsChanged}
          />
        </div>
        <div className=" flex gap-2 w-full ">
          <HeightSelector
            formData={formData}
            setFormData={setFormData}
            // setIsChanged={setIsChanged}
          />
          <IdentitySelector
            formData={formData}
            setFormData={setFormData}
            // setIsChanged={setIsChanged}
          />
        </div>

        {/* {isChanged && ( */}

        {/* )} */}
      </div>
    </div>
  );
};

const OnlyFansInfo: React.FC<DataProps> = ({ formData, setFormData }) => {
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    // setIsChanged(true);
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className=" pb-[1rem] ">
      <h3 className=" mt-[2rem] text-[1.2rem] ">OnlyFans Info</h3>

      <div className=" mt-[2rem] ">
        <div className=" space-y-2 w-full ">
          <label htmlFor="" className=" text-gray-200 ">
            OnlyFans Username
          </label>
          <input
            type="text"
            name="userName"
            value={formData.userName}
            onChange={handleChange}
            className=" w-full px-3 py-2 border-2 border-[#D6BFA7] rounded-md outline-none bg-transparent "
            placeholder="Enter username"
          />
        </div>
      </div>

      <div className=" mt-[2rem] grid grid-cols-3 gap-3  ">
        <div className=" flex flex-col items-center justify-center space-y-3 ">
          <FiVideo className=" text-[1.7rem] " />
          <input
            type="number"
            placeholder="Enter number"
            value={formData.onlyFansInfo.video ?? ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                onlyFansInfo: {
                  ...formData.onlyFansInfo,
                  video: e.target.value === "" ? null : Number(e.target.value),
                },
              })
            }
            className=" outline-none bg-transparent py-2 text-center border-2 border-[#D6BFA7] rounded-full w-full "
          />
        </div>
        <div className=" flex flex-col items-center justify-center space-y-3 ">
          <AiOutlineCamera className=" text-[1.7rem] " />
          <input
            type="number"
            placeholder="Enter number"
            value={formData.onlyFansInfo.img ?? ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                onlyFansInfo: {
                  ...formData.onlyFansInfo,
                  img: e.target.value === "" ? null : Number(e.target.value),
                },
              })
            }
            className=" outline-none bg-transparent py-2 text-center border-2 border-[#D6BFA7] rounded-full w-full "
          />
        </div>
        <div className=" flex flex-col items-center justify-center space-y-3 ">
          <FaRegHeart className=" text-[1.7rem] " />
          <input
            type="number"
            placeholder="Enter number"
            value={formData.onlyFansInfo.react ?? ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                onlyFansInfo: {
                  ...formData.onlyFansInfo,
                  react: e.target.value === "" ? null : Number(e.target.value),
                },
              })
            }
            className=" outline-none bg-transparent py-2 text-center border-2 border-[#D6BFA7] rounded-full w-full "
          />
        </div>
      </div>

      <div className=" ">
        <OnlyFansImgs formData={formData} setFormData={setFormData} />
      </div>
      <div>
        <OnlyFansVideo formData={formData} setFormData={setFormData} />
      </div>
    </div>
  );
};

interface SelectorProps {
  formData: FormDataType;
  setFormData: React.Dispatch<React.SetStateAction<FormDataType>>;
}

const CountrySelector: React.FC<SelectorProps> = ({
  formData,
  setFormData,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const countryRef = useRef<HTMLDivElement | null>(null);

  const countries = [
    { name: "Norway", code: "NO" },
    { name: "Sweden", code: "SE" },
    { name: "Denmark", code: "DK" },
    { name: "Finland", code: "FI" },
    { name: "Iceland", code: "IS" },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        countryRef.current &&
        !countryRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className=" space-y-2 w-full ">
      <label htmlFor="" className=" text-gray-200 ">
        Nationality
      </label>
      <div className=" border-2 border-[#D6BFA7] rounded-md ">
        <div className=" relative text-center " ref={countryRef}>
          <div
            className="w-full px-3 py-2 cursor-pointer flex items-center justify-between gap-3 text-[#d1d1d1] "
            onClick={() => setIsOpen(!isOpen)}
          >
            <span>{formData.nationality}</span>
            <IoIosArrowDown
              className={` ${
                isOpen ? "rotate-180" : ""
              } transition-all duration-300 ease-in-out text-[1.1rem] `}
            />
          </div>
          {isOpen && (
            <ul className="absolute w-full border-2 border-[#D6BFA7] rounded-lg mt-2 shadow-lg z-10 bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] max-h-[10rem] overflow-y-auto custom-scrollbar ">
              {countries.map((country, idx) => (
                <li
                  key={idx}
                  className="px-4 py-2 hover:bg-[#D6BFA7]/20 cursor-pointer rounded-md "
                  onClick={() => {
                    setFormData({
                      ...formData,
                      nationality: country.name,
                      // countryCode: country.code,
                    });
                    setIsOpen(false);
                    // setIsChanged(true);
                  }}
                >
                  {country.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

const IdentitySelector: React.FC<SelectorProps> = ({
  formData,
  setFormData,
  // setIsChanged,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const identityRef = useRef<HTMLDivElement | null>(null);

  const identity = [
    "Man",
    "Woman",
    "Non-binary",
    "Transsexual",
    "BDSM",
    "Gay",
    "Lesbian",
    "Fetish",
    "Other",
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        identityRef.current &&
        !identityRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className=" space-y-2 w-full ">
      <label htmlFor="" className=" text-gray-200 ">
        Identity
      </label>
      <div className=" border-2 border-[#D6BFA7] rounded-md ">
        <div className=" relative text-center " ref={identityRef}>
          <div
            className="w-full px-3 py-2 cursor-pointer flex items-center justify-between gap-3 text-[#d1d1d1] "
            onClick={() => setIsOpen(!isOpen)}
          >
            <span>{formData.identity}</span>
            <IoIosArrowDown
              className={` ${
                isOpen ? "rotate-180" : ""
              } transition-all duration-300 ease-in-out text-[1.1rem] `}
            />
          </div>
          {isOpen && (
            <ul className="absolute w-full border-2 border-[#D6BFA7] rounded-lg mt-2 shadow-lg z-10 bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] max-h-[10rem] overflow-y-auto custom-scrollbar ">
              {identity.map((idnt, idx) => (
                <li
                  key={idx}
                  className="px-4 py-2 hover:bg-[#D6BFA7]/20 cursor-pointer rounded-md "
                  onClick={() => {
                    setFormData({
                      ...formData,
                      identity: idnt,
                    });
                    setIsOpen(false);
                    // setIsChanged(true);
                  }}
                >
                  {idnt}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

const EyeColorSelector: React.FC<SelectorProps> = ({
  formData,
  setFormData,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  const eyeColors: string[] = [
    "Black",
    "Brown",
    "Hazel",
    "Amber",
    "Blue",
    "Gray",
    "Green",
    "Other",
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className=" space-y-2 w-full ">
      <label htmlFor="" className=" text-gray-200 ">
        Eye Color
      </label>
      <div className=" border-2 border-[#D6BFA7] rounded-md ">
        <div className=" relative text-center " ref={ref}>
          <div
            className="w-full px-3 py-2 cursor-pointer flex items-center justify-between gap-3 text-[#d1d1d1] "
            onClick={() => setIsOpen(!isOpen)}
          >
            <span>{formData.eyeColor}</span>
            <IoIosArrowDown
              className={` ${
                isOpen ? "rotate-180" : ""
              } transition-all duration-300 ease-in-out text-[1.1rem] `}
            />
          </div>
          {isOpen && (
            <ul className="absolute w-full border-2 border-[#D6BFA7] rounded-lg mt-2 shadow-lg z-10 bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] max-h-[10rem] overflow-y-auto custom-scrollbar ">
              {eyeColors.map((color, idx) => (
                <li
                  key={idx}
                  className="px-4 py-2 hover:bg-[#D6BFA7]/20 cursor-pointer rounded-md "
                  onClick={() => {
                    setFormData({
                      ...formData,
                      eyeColor: color,
                      // countryCode: country.code,
                    });
                    setIsOpen(false);
                    // setIsChanged(true);
                  }}
                >
                  {color}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

const HairColorSelector: React.FC<SelectorProps> = ({
  formData,
  setFormData,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  const hairColors: string[] = [
    "Black",
    "Dark Brown",
    "Light Brown",
    "Blonde",
    "Red",
    "Gray",
    "White",
    "Dyed / Colored",
    "Bald / No Hair",
    "Other",
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className=" space-y-2 w-full ">
      <label htmlFor="" className=" text-gray-200 ">
        Hair Color
      </label>
      <div className=" border-2 border-[#D6BFA7] rounded-md ">
        <div className=" relative text-center " ref={ref}>
          <div
            className="w-full px-3 py-2 cursor-pointer flex items-center justify-between gap-3 text-[#d1d1d1] "
            onClick={() => setIsOpen(!isOpen)}
          >
            <span>{formData.hairColor}</span>
            <IoIosArrowDown
              className={` ${
                isOpen ? "rotate-180" : ""
              } transition-all duration-300 ease-in-out text-[1.1rem] `}
            />
          </div>
          {isOpen && (
            <ul className="absolute w-full border-2 border-[#D6BFA7] rounded-lg mt-2 shadow-lg z-10 bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] max-h-[10rem] overflow-y-auto custom-scrollbar ">
              {hairColors.map((color, idx) => (
                <li
                  key={idx}
                  className="px-4 py-2 hover:bg-[#D6BFA7]/20 cursor-pointer rounded-md "
                  onClick={() => {
                    setFormData({
                      ...formData,
                      hairColor: color,
                      // countryCode: country.code,
                    });
                    setIsOpen(false);
                    // setIsChanged(true);
                  }}
                >
                  {color}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

const HeightSelector: React.FC<SelectorProps> = ({ formData, setFormData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  const heights: string[] = [
    "Under 4'10\"",
    "4'10\" - 5'0\"",
    "5'1\" - 5'3\"",
    "5'4\" - 5'6\"",
    "5'7\" - 5'9\"",
    "5'10\" - 6'0\"",
    "6'1\" - 6'3\"",
    "Above 6'3\"",
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className=" space-y-2 w-full ">
      <label htmlFor="" className=" text-gray-200 ">
        Height
      </label>
      <div className=" border-2 border-[#D6BFA7] rounded-md ">
        <div className=" relative text-center " ref={ref}>
          <div
            className="w-full px-3 py-2 cursor-pointer flex items-center justify-between gap-3 text-[#d1d1d1] "
            onClick={() => setIsOpen(!isOpen)}
          >
            <span>{formData.height}</span>
            <IoIosArrowDown
              className={` ${
                isOpen ? "rotate-180" : ""
              } transition-all duration-300 ease-in-out text-[1.1rem] `}
            />
          </div>
          {isOpen && (
            <ul className="absolute w-full border-2 border-[#D6BFA7] rounded-lg mt-2 shadow-lg z-10 bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] max-h-[10rem] overflow-y-auto custom-scrollbar ">
              {heights.map((height, idx) => (
                <li
                  key={idx}
                  className="px-4 py-2 hover:bg-[#D6BFA7]/20 cursor-pointer rounded-md "
                  onClick={() => {
                    setFormData({
                      ...formData,
                      height: height,
                      // countryCode: country.code,
                    });
                    setIsOpen(false);
                    // setIsChanged(true);
                  }}
                >
                  {height}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

const OnlyFansImgs: React.FC<DataProps> = ({ formData, setFormData }) => {
  const [errors, setErrors] = useState<{ imgs?: string }>({});
  const [loading, setLoading] = useState(false);
  const [uploadImgOpen, setUploadImgOpen] = useState(false);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFiles = Array.from(event.target.files || []);
    const maxSize = 2 * 1024 * 1024;
    const maxFiles = 4;
    const existingImages = formData.onlyFansInfo?.imgs || [];

    if (existingImages.length >= maxFiles) {
      setErrors((prev) => ({
        ...prev,
        imgs: "You can upload a maximum of 4 images.",
      }));
      return;
    }

    const allowedFiles = selectedFiles.slice(
      0,
      maxFiles - existingImages.length
    );

    const validFiles: File[] = [];
    allowedFiles.forEach((file) => {
      if (file.size <= maxSize) {
        validFiles.push(file);
      } else {
        setErrors((prev) => ({
          ...prev,
          imgs: `${file.name} exceeds 2 MB size limit.`,
        }));
      }
    });

    if (validFiles.length === 0) return;

    setErrors((prev) => ({ ...prev, imgs: undefined }));
    setLoading(true);

    try {
      const uploadedUrls = (
        await Promise.all(validFiles.map(uploadFile))
      ).filter((url): url is string => url !== null);

      setFormData((prev) => ({
        ...prev,
        onlyFansInfo: {
          ...prev.onlyFansInfo,
          imgs: [...existingImages, ...uploadedUrls],
        },
      }));
    } catch (error) {
      console.error("Upload error:", error);
      setErrors((prev) => ({
        ...prev,
        imgs: "An error occurred while uploading the files.",
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleClearFile = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      onlyFansInfo: {
        ...prev.onlyFansInfo,
        imgs: prev.onlyFansInfo?.imgs?.filter((_, i) => i !== index),
      },
    }));
  };

  return (
    <div className=" mt-[2rem] ">
      <div>
        <div className=" mt-5 flex items-center justify-between ">
          <h3 className=" font-medium text-gray-200 ">Images</h3>
          <div
            onClick={() => setUploadImgOpen(!uploadImgOpen)}
            className=" bg-[#D6BFA7] p-2 text-[1.2rem] text-[#000] rounded-full cursor-pointer transition-all duration-300 ease-in-out "
          >
            {uploadImgOpen ? <FaMinus /> : <FaPlus />}
          </div>
        </div>

        {uploadImgOpen && (
          <div
            onClick={() =>
              document.getElementById("galleryFile-click")?.click()
            }
            className="mt-3 relative w-full flex flex-col items-center justify-center gap-4 border-2 border-[#616161] rounded-md cursor-pointer py-6 px-4"
          >
            {loading && <FetchLoading />}
            <button
              type="button"
              className="text-white transition-all duration-300 ease-in-out active:scale-95 text-[2rem] py-1 px-8 rounded-full"
            >
              <SlCloudUpload />
            </button>
            <div className="text-center text-gray-500">
              <p>
                You can upload up to 4 images. Each image must be under 2MB.
              </p>
              <p>Accepted formats: PNG, JPEG, JPG.</p>
            </div>
            <input
              id="galleryFile-click"
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>
        )}

        {errors.imgs && (
          <p className="text-red-500 text-sm mt-2 text-center">{errors.imgs}</p>
        )}

        {formData?.onlyFansInfo?.imgs &&
        formData.onlyFansInfo.imgs.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4">
            {formData.onlyFansInfo.imgs.map((img: string, index: number) => (
              <div key={index} className="relative h-[10rem]">
                <div className="absolute flex justify-end z-40 bg-black/50 text-[#fff] p-2 right-2 top-2 rounded-full">
                  <button type="button" onClick={() => handleClearFile(index)}>
                    <RxCross2 className="text-xl" />
                  </button>
                </div>
                <div className="relative w-full h-full rounded-lg p-2">
                  <Image
                    loading="lazy"
                    placeholder="blur"
                    src={img}
                    alt={`gallery-img-${index}`}
                    fill
                    blurDataURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxIiBoZWlnaHQ9IjEiPjxyZWN0IHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNjY2NjY2MiLz48L3N2Zz4="
                    className="w-full h-full object-cover rounded-md"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className=" min-h-[5rem] flex items-center justify-center text-gray-400 ">
            No images selected yet
          </div>
        )}
      </div>
    </div>
  );
};

const OnlyFansVideo: React.FC<DataProps> = ({ formData, setFormData }) => {
  const [errors, setErrors] = useState<{ video?: string }>({});
  const [loading, setLoading] = useState(false);
  const [uploadVideoOpen, setUploadVideoOpen] = useState(false);

  const handleVideoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    const maxSize = 20 * 1024 * 1024; // 20 MB

    if (!file) return;

    const isAcceptedFormat = [
      "video/mp4",
      "video/quicktime",
      "video/webm",
    ].includes(file.type);
    if (!isAcceptedFormat) {
      setErrors({ video: "Unsupported format. Use MP4, MOV, or WebM." });
      return;
    }

    if (file.size > maxSize) {
      setErrors({ video: "Video size must be under 20 MB." });
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const url = await uploadVideo(file);
      if (url) {
        setFormData((prev) => ({
          ...prev,
          onlyFansInfo: {
            ...prev.onlyFansInfo,
            videos: url,
          },
        }));
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      setErrors({ video: "An error occurred while uploading the video." });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveVideo = () => {
    setFormData((prev) => ({
      ...prev,
      onlyFansInfo: {
        ...prev.onlyFansInfo,
        videos: "",
      },
    }));
  };

  // console.log(formData);

  return (
    <div className="mt-10">
      <div className=" mt-5 flex items-center justify-between ">
        <h3 className=" font-medium text-gray-200 ">Video</h3>
        <div
          onClick={() => setUploadVideoOpen(!uploadVideoOpen)}
          className=" bg-[#D6BFA7] p-2 text-[1.2rem] text-[#000] rounded-full cursor-pointer transition-all duration-300 ease-in-out "
        >
          {uploadVideoOpen ? <FaMinus /> : <FaPlus />}
        </div>
      </div>

      {uploadVideoOpen && (
        <div
          onClick={() => document.getElementById("videoFile-click")?.click()}
          className="mt-3 relative w-full flex flex-col items-center justify-center gap-4 border-2 border-[#616161] rounded-md cursor-pointer py-6 px-4"
        >
          {loading && <FetchLoading />}
          <button
            type="button"
            className="text-white transition-all duration-300 ease-in-out active:scale-95 text-[2rem] py-1 px-8 rounded-full"
          >
            <SlCloudUpload />
          </button>
          <div className="text-center text-gray-500">
            <p>Only one video allowed. Max size 20MB.</p>
            <p>Accepted formats: MP4, MOV, WebM.</p>
          </div>
          <input
            id="videoFile-click"
            type="file"
            accept="video/mp4,video/quicktime,video/webm"
            className="hidden"
            onChange={handleVideoUpload}
          />
        </div>
      )}

      {errors.video && (
        <p className="text-red-500 text-sm mt-2 text-center">{errors.video}</p>
      )}

      {formData?.onlyFansInfo?.videos ? (
        <div className="relative mt-4 w-[15rem] h-[12rem]">
          <div className="absolute flex justify-end z-40 bg-black/50 text-[#fff] p-2 right-2 top-2 rounded-full">
            <button type="button" onClick={handleRemoveVideo}>
              <RxCross2 className="text-xl" />
            </button>
          </div>
          <video
            src={formData.onlyFansInfo.videos}
            controls
            className="w-full h-full rounded-lg object-cover"
          />
        </div>
      ) : (
        <div className=" min-h-[5rem] flex items-center justify-center text-gray-400 ">
          No video selected yet
        </div>
      )}
    </div>
  );
};
