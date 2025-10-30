import { useData } from "@/context/Context";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { FiUpload } from "react-icons/fi";
import { GoSignOut } from "react-icons/go";
import { RxCross2 } from "react-icons/rx";
import * as XLSX from "xlsx";
import { ButtonLoading } from "./Loading";
import NorwayFlag from "@/assets/norway.png";
import SwedenFlag from "@/assets/sweden.png";
import DenmarkFlag from "@/assets/denmark.png";
import FinlandFlag from "@/assets/finland.png";
import IcelandFlag from "@/assets/iceland.png";
import OtherFlag from "@/assets/OtherFlag.png";
import Image from "next/image";

const Util = () => {
  return <div>Util</div>;
};

export default Util;

export const SignOutButton = () => {
  const { logout } = useData();
  const router = useRouter();

  return (
    <div
      onClick={() => {
        logout();
        router.push("/");
      }}
      className="flex items-center gap-2 border-2 border-[#D6BFA7] cursor-pointer text-[#D6BFA7] transition-colors duration-300 ease-in-out rounded-full md:rounded-lg px-3 md:px-8 py-3 md:py-2 text-[1.1rem]  "
    >
      <GoSignOut className=" text-[1.3rem] " />
      <span className=" md:flex hidden ">Sign Out</span>
    </div>
  );
};

export const AddUrlsModal = () => {
  const [openModal, setOpenModal] = useState(false);
  const [urls, setUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState("Norway");
  const [toastMessage, setToastMessage] = useState({
    type: "",
    message: "",
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = new Uint8Array(evt.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      // const rows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });
      const rows = XLSX.utils.sheet_to_json<(string | number | undefined)[]>(
        sheet,
        { header: 1 }
      );

      // Flatten cells and filter valid OnlyFans URLs
      const extracted = rows
        .flat()
        .map((val) => (typeof val === "string" ? val.trim() : ""))
        .filter((val) => val.startsWith("https://onlyfans.com/"));

      setUrls(extracted);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleSubmit = async () => {
    if (urls.length === 0) {
      setToastMessage({
        type: "ERROR",
        message: "No OnlyFans URLs found",
      });
      return;
    }
    if (!selectedCountry) {
      setToastMessage({
        type: "ERROR",
        message: "Select a country",
      });
      return;
    }

    try {
      setUploading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/add-user-via-url`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ urls, country: selectedCountry }),
        }
      );

      const result = await res.json();
      if (result.success) {
        setUrls([]);
        setToastMessage({
          type: "SUCCESS",
          message: "Users added successfully ✅",
        });
        setTimeout(() => {
          setOpenModal(false);
          setToastMessage({
            type: "",
            message: "",
          });
        }, 3000);
      } else {
        setToastMessage({
          type: "ERROR",
          message: "Something went wrong!!",
        });
      }
    } catch (error) {
      console.error(error);
      setToastMessage({
        type: "ERROR",
        message: "Failed to add users!!",
      });
    } finally {
      setUploading(false);
    }
  };

  // console.log(urls);

  return (
    <>
      <button
        onClick={() => setOpenModal(true)}
        className="rounded-md border-2 border-main px-5 py-2 text-[#000] hover:bg-main/90 bg-main font-medium transition-colors duration-300 ease-in-out text-nowrap "
      >
        Add with file
      </button>

      <div
        onClick={() => setOpenModal(false)}
        className={`fixed z-[100] w-screen ${
          openModal ? "visible opacity-100" : "invisible opacity-0"
        } inset-0 grid place-items-center bg-black/20 backdrop-blur-sm duration-100`}
      >
        <div
          onClick={(e_) => e_.stopPropagation()}
          className={`absolute max-w-[30rem] w-full rounded-lg bg-white text-black p-6 drop-shadow-lg ${
            openModal
              ? "opacity-1 duration-300"
              : "scale-110 opacity-0 duration-150"
          }`}
        >
          <div className="flex justify-between items-center mb-[2rem] ">
            <h2 className="text-lg font-semibold">Upload File</h2>
            <div
              onClick={() => setOpenModal(false)}
              className="text-xl cursor-pointer"
            >
              <RxCross2 />
            </div>
          </div>

          <div className=" mb-[.5rem] grid grid-cols-3 gap-2 ">
            <div
              onClick={() => setSelectedCountry("Norway")}
              className={` ${
                selectedCountry === "Norway"
                  ? "border-main"
                  : "border-[#e4e4e4]"
              } flex items-center justify-center gap-1 border-2  hover:border-main transition-colors duration-300 ease-in-out rounded-md p-2 cursor-pointer  `}
            >
              <Image
                src={NorwayFlag}
                alt="Norway Flag"
                className=" w-[1.5rem] object-contain  "
              />
              <span>Norway</span>
            </div>
            <div
              onClick={() => setSelectedCountry("Sweden")}
              className={` ${
                selectedCountry === "Sweden"
                  ? "border-main"
                  : "border-[#e4e4e4]"
              } flex items-center justify-center gap-1 border-2  hover:border-main transition-colors duration-300 ease-in-out rounded-md p-2 cursor-pointer  `}
            >
              <Image
                src={SwedenFlag}
                alt="Norway Flag"
                className=" w-[1.5rem] object-contain  "
              />
              <span>Sweden</span>
            </div>
            <div
              onClick={() => setSelectedCountry("Denmark")}
              className={` ${
                selectedCountry === "Denmark"
                  ? "border-main"
                  : "border-[#e4e4e4]"
              } flex items-center justify-center gap-1 border-2  hover:border-main transition-colors duration-300 ease-in-out rounded-md p-2 cursor-pointer  `}
            >
              <Image
                src={DenmarkFlag}
                alt="Norway Flag"
                className=" w-[1.5rem] object-contain  "
              />
              <span>Denmark</span>
            </div>
            <div
              onClick={() => setSelectedCountry("Finland")}
              className={` ${
                selectedCountry === "Finland"
                  ? "border-main"
                  : "border-[#e4e4e4]"
              } flex items-center justify-center gap-1 border-2  hover:border-main transition-colors duration-300 ease-in-out rounded-md p-2 cursor-pointer  `}
            >
              <Image
                src={FinlandFlag}
                alt="Norway Flag"
                className=" w-[1.5rem] object-contain  "
              />
              <span>Finland</span>
            </div>
            <div
              onClick={() => setSelectedCountry("Iceland")}
              className={` ${
                selectedCountry === "Iceland"
                  ? "border-main"
                  : "border-[#e4e4e4]"
              } flex items-center justify-center gap-1 border-2  hover:border-main transition-colors duration-300 ease-in-out rounded-md p-2 cursor-pointer  `}
            >
              <Image
                src={IcelandFlag}
                alt="Norway Flag"
                className=" w-[1.5rem] object-contain  "
              />
              <span>Iceland</span>
            </div>
            <div
              onClick={() => setSelectedCountry("Others")}
              className={` ${
                selectedCountry === "Others"
                  ? "border-main"
                  : "border-[#e4e4e4]"
              } flex items-center justify-center gap-1 border-2  hover:border-main transition-colors duration-300 ease-in-out rounded-md p-2 cursor-pointer  `}
            >
              <Image
                src={OtherFlag}
                alt="Norway Flag"
                className=" w-[1.5rem] object-contain  "
              />
              <span>Others</span>
            </div>
          </div>

          <label
            htmlFor="file-upload"
            className="cursor-pointer group block w-full"
          >
            <div className="flex flex-col items-center gap-2 rounded border border-dashed border-gray-400 px-4 py-2 hover:bg-gray-100 transition">
              <FiUpload className="text-xl text-balck " />
              <span className="text-sm text-gray-700 group-hover:text-black">
                Upload .xlsx or .csv file
              </span>
            </div>
            <input
              id="file-upload"
              type="file"
              accept=".xlsx,.csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          {urls.length > 0 && (
            <p className="text-green-600 my-2">
              ✅ Found {urls.length} OnlyFans URLs
            </p>
          )}

          <div className=" mt-[1rem] ">
            {toastMessage.type && toastMessage.message && (
              <p
                className={` ${
                  toastMessage.type === "ERROR"
                    ? "text-red-500"
                    : "text-green-500"
                } font-medium mb-2 `}
              >
                {toastMessage.message}
              </p>
            )}

            <div className="flex justify-end gap-2  ">
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="rounded-md bg-main/70 px-6 py-2 text-black shadow-inner "
              >
                Cancel
              </button>
              <button
                disabled={uploading || urls.length === 0}
                onClick={handleSubmit}
                className=" relative rounded-md cursor-pointer outline-none shadow-inner border-main bg-main w-[8rem] h-[2.7rem] text-black duration-150"
              >
                {uploading ? <ButtonLoading /> : "Add Users"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
