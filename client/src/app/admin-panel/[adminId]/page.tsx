"use client";

import React, { useEffect, useRef, useState } from "react";
import { FetchLoading } from "@/utils/Loading";
import { IoIosArrowRoundUp } from "react-icons/io";
import { SiSololearn } from "react-icons/si";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
  XAxis,
  YAxis,
} from "recharts";
import { useData } from "@/context/Context";
import { MdOutlineKeyboardArrowDown } from "react-icons/md";
import { FaChartLine, FaUsersGear } from "react-icons/fa6";
import { AiOutlineClockCircle } from "react-icons/ai";

interface MonthlyEarning {
  date: string;
  balance: number;
}

interface PlanStat {
  planDuration: number;
  count: number;
}

interface SummaryData {
  currentEarnings: number;
  earningPercentageChange: string;
  isEarningIncrease: boolean;

  currentSales: number;
  salesPercentageChange: string;
  isSalesIncrease: boolean;

  currentNewUsers: number;
  newUserPercentageChange: string;
  isNewUserIncrease: boolean;

  pendingToday: number;
  pendingPercentageChange: string;
  isPendingIncrease: boolean;

  yearlyEarnings: MonthlyEarning[];

  planStats: PlanStat[];
}

interface PageProps {
  params: Promise<{ adminId: string }>;
}

type FilterType = {
  productStats: "Daily" | "Weekly" | "Monthly" | "Yearly";
};

const Page: React.FC<PageProps> = ({ params }) => {
  const { adminId } = React.use(params);

  const [data, setData] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { userData } = useData();
  const [filter, setFilter] = useState<FilterType>({
    productStats: "Monthly",
  });

  useEffect(() => {
    const getSummaryData = async () => {
      try {
        const query = new URLSearchParams({
          filter: JSON.stringify(filter),
        }).toString();

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/summary?${query}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${userData.token}`,
            },
          }
        );
        if (!res.ok) {
          throw new Error("Failed to fetch data");
        }
        const data = await res.json();
        setData(data);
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

    if (userData.token) {
      getSummaryData();
    }
  }, [userData.token, filter, adminId]);

  if (loading)
    return (
      <div className=" relative min-h-[20rem] ">
        <FetchLoading />
      </div>
    );
  if (error) return <div>Error: {error}</div>;
  if (!data) return <div>No data found</div>;

  // console.log(data);

  return (
    <div className=" pb-[5rem] text-[#fff] pr-1 lg:pr-[1rem] ">
      <h3 className=" text-[1.5rem] ">Dashboard</h3>
      <Summary data={data} />

      <div className=" flex md:flex-row flex-col gap-4 2xl:gap-10 mt-[3rem] ">
        <BalanceChart data={data} />
        <Products data={data} filter={filter} setFilter={setFilter} />
      </div>
    </div>
  );
};

export default Page;

type ProductProps = {
  data: SummaryData;
  filter: FilterType;
  setFilter: React.Dispatch<React.SetStateAction<FilterType>>;
};

const options = ["Daily", "Weekly", "Monthly", "Yearly"] as const;
type Option = (typeof options)[number];

const Products = ({ data, filter, setFilter }: ProductProps) => {
  // const allPlans = [7, 15, 30, 60, 90, 180];
  const allPlans = [7, 30, 90, 180];

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (option: Option) => {
    setFilter({
      ...filter,
      productStats: option,
    });
    setIsOpen(false);
  };

  const normalizedPlanStats = allPlans.map((duration) => {
    const found = data?.planStats.find((p) => p.planDuration === duration);
    return {
      planDuration: duration,
      count: found ? found.count : 0,
    };
  });

  return (
    <div className=" md:max-w-[20rem] lg:max-w-[25rem] w-full p-[1rem] bg-[#D6BFA7]/10 rounded-md pb-[2rem] ">
      <div className=" flex items-center justify-between ">
        <h3>Product Sold</h3>
        <div className="relative inline-block text-left" ref={dropdownRef}>
          <button
            onClick={() => setIsOpen((prev) => !prev)}
            className="px-4 py-1 bg-[#D6BFA7] text-black rounded-md shadow hover:bg-[#cbb197] transition flex items-center justify-center "
          >
            <span>{filter.productStats}</span>
            <MdOutlineKeyboardArrowDown
              className={` ${
                isOpen ? "rotate-180" : ""
              } text-[1.4rem] transition-all duration-300 ease-in-out `}
            />
          </button>

          {isOpen && (
            <div className="absolute z-10 mt-2 w-full  bg-gradient-to-r from-[#1B0206] to-[#2C040B] border border-[#1B0206] rounded-md shadow-lg">
              {options.map((option) => (
                <div
                  key={option}
                  onClick={() => handleSelect(option)}
                  className={`px-4 py-2 cursor-pointer hover:bg-[#1B0206] ${
                    filter.productStats === option
                      ? "bg-[#2C040B] font-medium"
                      : ""
                  }`}
                >
                  {option}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-[2rem] space-y-4">
        {normalizedPlanStats.map((plan) => {
          const progressPercent = Math.min((plan.count / 20) * 100, 100); // Max 100%

          return (
            <div key={plan.planDuration}>
              <div className="flex items-center justify-between text-sm font-medium">
                <span>{plan.planDuration} Day</span>
                <span>
                  {plan.count} {plan.count === 1 ? "Time" : "Times"}
                </span>
              </div>

              <div className="w-full h-2 mt-2 bg-[#D6BFA7]/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#D6BFA7] "
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

type SummaryProps = {
  data: SummaryData;
};


const Summary = ({ data }: SummaryProps) => {
  return (
    <div className=" grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-4 mt-7 ">
      <div className=" flex items-center justify-between bg-[#D6BFA7]/10 rounded-md p-4 ">
        <div>
          <h3 className=" text-[#bdbbbb] uppercase ">Earning (Monthly)</h3>
          <div className=" text-[1.5rem] font-semibold my-2 ">
            Nok {data.currentEarnings}
          </div>
          <div className=" flex items-center gap-4 ">
            <div className=" flex items-center text-green-500 ">
              <IoIosArrowRoundUp className=" text-[1.3rem] " />
              <span className=" text-sm ">{data.earningPercentageChange}%</span>
            </div>
            <div className=" text-sm text-[#a0a0a0] ">Since Last Month</div>
          </div>
        </div>
        <div className=" text-[3rem] text-[#D6BFA7] ">
          <SiSololearn />
        </div>
      </div>
      <div className=" flex items-center justify-between bg-[#D6BFA7]/10 rounded-md p-4 ">
        <div>
          <h3 className=" text-[#bdbbbb] uppercase ">Sales</h3>
          <div className=" text-[1.5rem] font-semibold my-2 ">
            {data.currentSales}
          </div>
          <div className=" flex items-center gap-4 ">
            <div className=" flex items-center text-green-500 ">
              <IoIosArrowRoundUp className=" text-[1.3rem] " />
              <span className=" text-sm ">{data.salesPercentageChange}%</span>
            </div>
            <div className=" text-sm text-[#a0a0a0] ">Since Last Month</div>
          </div>
        </div>
        <div className=" text-[3rem] text-[#D6BFA7] ">
          <FaChartLine />
        </div>
      </div>
      <div className=" flex items-center justify-between bg-[#D6BFA7]/10 rounded-md p-4 ">
        <div>
          <h3 className=" text-[#bdbbbb] uppercase ">New User</h3>
          <div className=" text-[1.5rem] font-semibold my-2 ">
            {data.currentNewUsers}
          </div>
          <div className=" flex items-center gap-4 ">
            <div className=" flex items-center text-green-500 ">
              <IoIosArrowRoundUp className=" text-[1.3rem] " />
              <span className=" text-sm ">{data.newUserPercentageChange}%</span>
            </div>
            <div className=" text-sm text-[#a0a0a0] ">Since Last Month</div>
          </div>
        </div>
        <div className=" text-[3rem] text-[#D6BFA7] ">
          <FaUsersGear />
        </div>
      </div>
      <div className=" flex items-center justify-between bg-[#D6BFA7]/10 rounded-md p-4 ">
        <div>
          <h3 className=" text-[#bdbbbb] ">Pending Requests</h3>
          <div className=" text-[1.5rem] font-semibold my-2 ">
            {data.pendingToday}
          </div>
          <div className=" flex items-center gap-4 ">
            <div className=" flex items-center text-green-500 ">
              <IoIosArrowRoundUp className=" text-[1.3rem] " />
              <span className=" text-sm ">{data.pendingPercentageChange}%</span>
            </div>
            <div className=" text-sm text-[#a0a0a0] ">Since Yesterday</div>
          </div>
        </div>
        <div className=" text-[3rem] text-[#D6BFA7] ">
          <AiOutlineClockCircle />
        </div>
      </div>
    </div>
  );
};


const BalanceChart = ({ data }: SummaryProps) => {
  // const data = [
  //   { date: "Jan", balance: 4000 },
  //   { date: "Feb", balance: 11000 },
  //   { date: "Mar", balance: 12000 },
  //   { date: "Apr", balance: 12750 },
  //   { date: "May", balance: 14000 },
  //   { date: "Jun", balance: 14100 },
  //   { date: "Jul", balance: 14000 },
  //   { date: "Aug", balance: 13800 },
  //   { date: "Sep", balance: 13800 },
  //   { date: "Oct", balance: 15500 },
  //   { date: "Nov", balance: 15500 },
  //   { date: "Dec", balance: 20500 },
  // ];

  if (!data.yearlyEarnings) {
    return <div>Yearly Earning data not found</div>;
  }

  return (
    <div className=" w-full bg-[#D6BFA7]/10 p-3 md:p-[1rem] rounded-md ">
      <h3 className="mb-[2rem] font-medium ">Monthly Report</h3>
      <div className="w-full h-[25rem] ">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.yearlyEarnings} margin={{ right: 8 }}>
            {" "}
            <defs>
              <linearGradient id="colorFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D6BFA7" stopOpacity={0.6} />
                <stop offset="100%" stopColor="#D6BFA7" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              angle={-45}
              textAnchor="end"
              height={40}
              interval={0}
              tick={{ fill: "#D6BFA7", fontSize: 14 }}
              axisLine={{ stroke: "#D6BFA7", strokeWidth: 1 }}
            />
            <YAxis
              tick={{ fill: "#D6BFA7", fontSize: 14 }}
              axisLine={{ stroke: "#D6BFA7", strokeWidth: 1 }}
              tickFormatter={(value) => `Kr ${(value / 1000).toFixed(1)}k`}
            />
            <Tooltip content={<CustomBalanceTooltip />} />
            <Area
              type="monotone"
              dataKey="balance"
              stroke="#D6BFA7"
              fill="url(#colorFill)"
              fillOpacity={1}
              animationDuration={2000}
              dot={{ r: 4, stroke: "#D6BFA7", strokeWidth: 1, fill: "#D6BFA7" }}
              activeDot={{ r: 6 }}
              isAnimationActive={true}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};


const CustomBalanceTooltip = ({
  active,
  payload,
  label,
}: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#D6BFA7] py-2 rounded shadow w-[6rem] ">
        <p className="text-sm text-[#000] border-b border-[#838383] px-2 pb-2 mb-2 ">
          {label}
        </p>
        <p className="text-sm font-medium text-[#000] px-2 ">
          Kr {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};
