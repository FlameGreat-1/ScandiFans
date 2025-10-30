"use client";

import React, { useEffect, useRef, useState } from "react";
import ProfileImg from "@/assets/ProfileImg.png";
import Image from "next/image";
import { ButtonLoading, FetchLoading } from "@/utils/Loading";
import { FaHeart, FaXmark } from "react-icons/fa6";
import { AiOutlineEye } from "react-icons/ai";
import { FaSave } from "react-icons/fa";
import { uploadFile } from "@/utils/imageUpload";
import { useData } from "@/context/Context";
import { IoIosArrowDown } from "react-icons/io";
import { RiSave2Line } from "react-icons/ri";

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
  isApproved: boolean;
  planDuration: number;
  remainingDays?: number;
  onlyFansInfo?: OnlyFansInfo;
}

interface FormDataType {
  description: string;
  email: string;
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

interface DataProps {
  formData: FormDataType;
  setFormData: React.Dispatch<React.SetStateAction<FormDataType>>;
}

interface PageProps {
  params: Promise<{ userId: string }>;
}

const Page: React.FC<PageProps> = ({ params }) => {
  const { userId } = React.use(params);

  const [user, setUser] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormDataType>({
    description: "",
    email: "",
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

  useEffect(() => {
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

        // Update formData when user data is fetched
        setFormData({
          description: data.user.description || "",
          email: data.user.email || "",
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
          setError(err.message);
        } else {
          setError("Unknown error");
        }
      } finally {
        setLoading(false);
      }
    };

    getUser();
  }, [userId]);

  if (loading)
    return (
      <div className=" relative min-h-[20rem] ">
        <FetchLoading />
      </div>
    );
  if (error) return <div>Error: {error}</div>;
  if (!user) return <div>No user data</div>;

  return (
    <div className=" pb-[5rem] ">
      {
        !user.isApproved && <div className=" mb-[3rem] bg-[#D6BFA7]/30 py-2 pr-3 pl-4 border-l-4 border-[#D6BFA7] rounded-md text-yellow-500 md:text-base text-sm  ">
          <p>Please wait while your account is being reviewed by the admin. Once approved, your profile will be ready to promote.</p>
        </div>
      }
      <div>
        <ImageAndBio formData={formData} setFormData={setFormData} />
      </div>
      <div>
        <Details formData={formData} setFormData={setFormData} />
      </div>
    </div>
  );
};

export default Page;

const ImageAndBio: React.FC<DataProps> = ({ formData, setFormData }) => {
  const { userData } = useData();
  const [loading, setLoading] = useState(false);
  const [isImgChanged, setIsImgChanged] = useState(false);
  const [toastMessage, setToastMessage] = useState({
    type: "",
    message: "",
    msgFor: "",
  });

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;
    const maxSize = 5 * 1024 * 1024;

    if (selectedFile) {
      if (selectedFile.size <= maxSize) {
        // setErrors((prev) => ({ ...prev, file: null }));
        setLoading(true);

        try {
          const uploadedUrl = await uploadFile(selectedFile);
          if (uploadedUrl) {
            // setSelectedProfileImg(uploadedUrl);
            setFormData({
              ...formData,
              profileImg: uploadedUrl,
            });
            setIsImgChanged(true);
          } else {
            // setErrors((prev) => ({
            //   ...prev,
            //   file: "Failed to upload file to Cloudinary.",
            // }));
          }
        } catch (error) {
          console.error("Upload error:", error);
          // setErrors((prev) => ({
          //   ...prev,
          //   file: "An error occurred while uploading the file.",
          // }));
        } finally {
          setLoading(false);
        }
      } else {
        // setErrors((prev) => ({
        //   ...prev,
        //   file: "File size must be less than 5 MB.",
        // }));
      }
    }
  };

  const handleFileSubmit = async () => {
    if (!userData.token) {
      setToastMessage({
        type: "ERROR",
        message: "Something went wrong!!",
        msgFor: "FILE",
      });
    }

    // const payload: { [key: string]: any } = {};

    const payload: Record<string, unknown> = {};

    if (formData.profileImg?.trim())
      payload.profileImg = formData.profileImg.trim();

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/${userData?._id}/update`,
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
        console.log("User updated:", data.user);
        setToastMessage({
          type: "SUCCESS",
          message: "Profile Image Updated Successfully!!",
          msgFor: "FILE",
        });
        setIsImgChanged(false);
      } else {
        console.error("Update failed:", data.message);
        setToastMessage({
          type: "ERROR",
          message: "Failed to update profile!!",
          msgFor: "FILE",
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setToastMessage({
        type: "ERROR",
        message: "Failed to update profile!!",
        msgFor: "FILE",
      });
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
              setIsImgChanged(true);
            }}
            className={` ${
              loading ? "hidden" : ""
            } cursor-pointer absolute right-3 top-3 p-2 z-40 shadow-inner bg-[#7c6f61] rounded-full text-[#fff] w-fit text-[1.5rem] `}
          >
            <FaXmark />
          </div>
          <div
            onClick={handleFileSubmit}
            className={` ${
              isImgChanged ? "" : "hidden"
            } cursor-pointer absolute left-0 bottom-0 w-full p-2 z-50 shadow-inner bg-[#D6BFA7]/50 rounded-md px-5 text-[#fff] flex items-center justify-center gap-2  `}
          >
            <FaSave />
            <span>Save</span>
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

        {toastMessage.msgFor === "FILE" &&
          toastMessage.type &&
          toastMessage.message && (
            <p
              className={` mt-1 ${
                toastMessage.type === "ERROR"
                  ? "text-red-500"
                  : "text-green-500"
              } `}
            >
              {toastMessage.message}
            </p>
          )}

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

        <div className=" flex items-center gap-6 justify-center mt-[2rem] ">
          <div className=" flex items-center gap-1 ">
            <div className=" text-[1.5rem]  ">
              <AiOutlineEye />
            </div>
            <span>{formData.view}</span>
          </div>
          <div className=" flex items-center gap-1 ">
            <div className=" text-[1.3rem] ">
              <FaHeart className=" text-red-500 " />
            </div>
            <span>{formData.react}</span>
          </div>
        </div>
      </div>

      <div className=" flex-1 w-full ">
        <h3 className=" text-[1.2rem] ">About me</h3>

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
  const { userData } = useData();
  const [toastMessage, setToastMessage] = useState({
    type: "",
    message: "",
  });
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    // setIsChanged(true);
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () =>
    // e: React.FormEvent<HTMLFormElement | HTMLTextAreaElement>
    {
      // e.preventDefault();

      if (!userData.token) {
        setToastMessage({
          type: "ERROR",
          message: "Something went wrong!!",
        });
      }
      
      setIsLoading(true)

      // const payload: { [key: string]: any } = {};

      const payload: Record<string, unknown> = {};

      if (formData.description?.trim())
        payload.description = formData.description.trim();
      if (formData.userName?.trim())
        payload.userName = formData.userName.trim();
      if (formData.name?.trim()) payload.name = formData.name.trim();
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

      // const onlyFans: any = {};

      // const onlyFans: Record<string, unknown> = {};

      // if (
      //   formData.onlyFansInfo.video !== null &&
      //   !isNaN(formData.onlyFansInfo.video)
      // ) {
      //   onlyFans.video = formData.onlyFansInfo.video;
      // }

      // if (
      //   formData.onlyFansInfo.img !== null &&
      //   !isNaN(formData.onlyFansInfo.img)
      // ) {
      //   onlyFans.img = formData.onlyFansInfo.img;
      // }

      // if (
      //   formData.onlyFansInfo.react !== null &&
      //   !isNaN(formData.onlyFansInfo.react)
      // ) {
      //   onlyFans.react = formData.onlyFansInfo.react;
      // }

      // if (
      //   formData.onlyFansInfo.imgs !== undefined &&
      //   Array.isArray(formData.onlyFansInfo.imgs) &&
      //   formData.onlyFansInfo.imgs.length > 0
      // ) {
      //   onlyFans.imgs = formData.onlyFansInfo.imgs;
      // }

      // if (
      //   formData.onlyFansInfo.videos !== undefined &&
      //   typeof formData.onlyFansInfo.videos === "string" &&
      //   formData.onlyFansInfo.videos.trim() !== ""
      // ) {
      //   onlyFans.videos = formData.onlyFansInfo.videos;
      // }

      // if (Object.keys(onlyFans).length > 0) {
      //   payload.onlyFansInfo = onlyFans;
      // }

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/${userData?._id}/update`,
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
          console.log("User updated:", data.user);
          setToastMessage({
            type: "SUCCESS",
            message: "Updated Successfully!!",
          });
          // setIsChanged(false);
        } else {
          console.error("Update failed:", data.message);
          setToastMessage({
            type: "ERROR",
            message: "Failed to update data!!",
          });
        }
      } catch (error) {
        console.error("Error submitting form:", error);
        setToastMessage({
          type: "ERROR",
          message: "Failed to update data!!",
        });
      }
      finally{
        setIsLoading(false)
      }
    };

  return (
    <div>
      <h3 className=" mt-[3rem] text-[1.2rem] ">Personal Information</h3>

      <div className=" mt-[2rem] w-full space-y-8 ">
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
              disabled
              className=" w-full px-3 py-2 border-2 border-[#D6BFA7] rounded-md outline-none bg-transparent "
              placeholder="Enter email"
            />
          </div>
          <IdentitySelector
            formData={formData}
            setFormData={setFormData}
            // setIsChanged={setIsChanged}
          />
        </div>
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
          {/* <HairColorSelector
                  formData={formData}
                  setFormData={setFormData}
                  // setIsChanged={setIsChanged}
                /> */}
        </div>

        <div className=" flex justify-end ">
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

        {/* {isChanged && ( */}
        <div className=" flex justify-end ">
          <div
            onClick={handleSubmit}
            className=" relative  cursor-pointer h-[2.7rem] bg-[#D6BFA7] text-[#000] w-[9rem] rounded-md font-medium "
          >
            {
              isLoading ? <ButtonLoading /> : <div className="  flex items-center justify-center h-full gap-2 text-lg ">
              <RiSave2Line className=" text-[1.2rem] " />
            <span>Save</span>
            </div>
            }
          </div>
        </div>
        {/* )} */}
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
