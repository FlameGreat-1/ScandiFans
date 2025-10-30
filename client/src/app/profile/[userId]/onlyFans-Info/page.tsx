"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { FetchLoading } from "@/utils/Loading";
import { FaMinus, FaPlus, FaRegHeart } from "react-icons/fa6";
import { AiOutlineCamera } from "react-icons/ai";
import { uploadFile, uploadVideo } from "@/utils/imageUpload";
import { useData } from "@/context/Context";
import { RiSave2Line } from "react-icons/ri";
import { RxCross2 } from "react-icons/rx";
import { SlCloudUpload } from "react-icons/sl";
import { FiVideo } from "react-icons/fi";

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

  const { userData } = useData();
  const [toastMessage, setToastMessage] = useState({
    type: "",
    message: "",
  });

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

      const payload: Record<string, unknown> = {};

      if (formData.userName?.trim())
        payload.userName = formData.userName.trim();

      const onlyFans: Record<string, unknown> = {};

      if (
        typeof formData.onlyFansInfo.video === "number" &&
        !isNaN(formData.onlyFansInfo.video)
      ) {
        onlyFans.video = formData.onlyFansInfo.video;
      }
      if (
        typeof formData.onlyFansInfo.img === "number" &&
        !isNaN(formData.onlyFansInfo.img)
      ) {
        onlyFans.img = formData.onlyFansInfo.img;
      }
      if (
        typeof formData.onlyFansInfo.react === "number" &&
        !isNaN(formData.onlyFansInfo.react)
      ) {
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
    };

  // if (!isClientReady) return <PageLoading />;
  if (loading)
    return (
      <div className=" relative min-h-[20rem] ">
        <FetchLoading />
      </div>
    );
  if (error) return <div>Error: {error}</div>;
  if (!user) return <div>No user data</div>;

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
            className=" outline-none bg-transparent py-2 text-center border-2 rounded-full w-full "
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
            className=" outline-none bg-transparent py-2 text-center border-2 rounded-full w-full "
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
            className=" outline-none bg-transparent py-2 text-center border-2 rounded-full w-full "
          />
        </div>
      </div>

      <div className=" py-[2rem] ">
        <OnlyFansImgs formData={formData} setFormData={setFormData} />
      </div>
      <div>
        <OnlyFansVideo formData={formData} setFormData={setFormData} />
      </div>

      <div className=" mt-4 flex justify-end ">
        {toastMessage && toastMessage.type && toastMessage.message && (
          <p
            className={` ${
              toastMessage.type === "ERROR" ? "text-red-500" : "text-green-500"
            } text-sm `}
          >
            {toastMessage.message}
          </p>
        )}
      </div>

      <div className=" mt-[2rem] flex justify-end ">
        <button
          onClick={handleSubmit}
          className=" bg-[#D6BFA7] text-[#000] px-8 py-2 rounded-md font-medium flex items-center gap-2 "
        >
          <RiSave2Line className=" text-[1.2rem] " />
          <span>Save</span>
        </button>
      </div>
    </div>
  );
};

export default Page;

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

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4 ">
          {formData?.onlyFansInfo?.imgs?.map((img, index) => (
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

      {formData?.onlyFansInfo?.videos && (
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
      )}
    </div>
  );
};
