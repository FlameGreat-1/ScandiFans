"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import PlanIcon from "@/assets/PlanIcon.png";
import Image from "next/image";
import { GiCheckMark } from "react-icons/gi";
import { IoIosArrowDown } from "react-icons/io";
import { loadStripe } from "@stripe/stripe-js";
import { FaArrowLeft } from "react-icons/fa";
import { useData } from "@/context/Context";
import {
  Elements,
  useStripe,
  useElements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
} from "@stripe/react-stripe-js";
import { SignOutButton } from "@/utils/Util";
import Slider from "react-slick";
import Logo from "@/assets/Logo.png";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY as string
);

type Plan = {
  day: number;
  price: number;
  text: string;
  priceId: string | undefined;
};

type PlansProps = {
  selectedPlan: Plan;
  setSelectedPlan: React.Dispatch<React.SetStateAction<Plan>>;
};

const Page = () => {
  const { userData } = useData();
  const [selectedPlan, setSelectedPlan] = useState<Plan>({
    day: 0,
    price: 0,
    text: "Free",
    priceId: ""
  });
  const searchParams = useSearchParams();
  const value = searchParams.get("query");
  const planPrice = searchParams.get("price");
  const planDuration = searchParams.get("duration");
  const [isMount, setIsMount] = useState(true);

  useEffect(() => {
    setIsMount(false);
  }, []);

  if (isMount) {
    return null;
  }

  if (!userData._id || !userData.email || !userData.token) {
    return (
      <div className=" bg-gradient-to-tr from-[#000] via-[#000] to-[#470012] min-h-screen h-full text-[#fff] flex items-center justify-center ">
        <div className=" text-center space-y-2  ">
          <h3 className=" text-[2.5rem] font-semibold ">Account Needed</h3>
          <p>
            You must create an account before you can buy a membership or
            proceed with this action.
          </p>

          <div className=" pt-[3rem] ">
            <Link
              href={`/`}
              className=" bg-[#D6BFA7] border-2 border-[#D6BFA7] text-[#000] hover:bg-[#fff] hover:border-[#fff] transition-colors duration-300 ease-in-out px-8 py-2 rounded-md  "
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className=" bg-[linear-gradient(to_top_right,#1B0206,#1B0206,#1B0206,#2C040B,#2C040B)] min-h-screen h-full text-[#fff] ">
      <div className=" max-w-[1400px] mx-auto h-full px-3 z-50 ">
        <div className=" fixed left-0 top-0 w-full bg-gradient-to-r from-[#1B0206] to-[#2C040B] z-50 ">
          <div className=" max-w-[1400px] mx-auto  h-[5rem] flex items-center justify-between px-3 ">
            <Link href={`/`} className=" text-[2rem] ">
              <Image
                src={Logo}
                alt="Logo"
                className=" w-[10rem] object-contain "
              />
            </Link>
            <SignOutButton />
          </div>
        </div>

        <div className=" min-h-[calc(100vh-5rem)] pt-[2rem] pb-[5rem] ">
          {value === "overview" ? (
            <Overview />
          ) : value === "payment" && planDuration && planPrice ? (
            <MakePayment
              selectedPlan={selectedPlan}
              // setSelectedPlan={setSelectedPlan}
              planDuration={planDuration}
              planPrice={planPrice}
            />
          ) : (
            <Plans
              selectedPlan={selectedPlan}
              setSelectedPlan={setSelectedPlan}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Page;

type MakePaymentProps = {
  selectedPlan: Plan;
  planDuration: string;
  planPrice: string;
};

const MakePayment: React.FC<MakePaymentProps> = ({
  selectedPlan,
  planDuration,
  planPrice,
}) => {
  const { userData } = useData();

  return (
    <div className=" max-w-[1400px] mt-[5rem] mx-auto leading-tight flex gap-5 md:flex-row flex-col ">
      <div className=" flex-1 ">
        <div className=" flex items-center gap-4 ">
          <Link
            href={`/planer`}
            className=" bg-[#D6BFA7] p-3 rounded-full w-fit text-[#000] shadow-inner "
          >
            <FaArrowLeft />
          </Link>
          <div className=" text-[1.5rem] font-medium ">ScandiFans</div>
        </div>

        <div className=" max-w-[30rem] mt-[2rem] space-y-2 ">
          <div className=" text-[1.2rem] text-[#d1d1d1] font-semibold ">
            Step 3 of 3
          </div>
          <h3 className=" text-[1.5rem] lg:text-[1.7rem] font-semibold leading-tight text-[#F4F1ED] ">
            Set up your credit or debit card
          </h3>
        </div>

        <div className=" mt-[2rem] ">
          <div className=" font-semibold text-[#c5c5c5] ">Subscription Fee</div>
          <div className=" flex items-center gap-3 mt-2 ">
            <div className=" text-[2rem] lg:text-[2.5rem] font-bold text-[#F4F1ED] ">
              Nok {planPrice}
            </div>
            <div className=" lg:text-lg leading-none space-y-1 font-medium text-[#d6d6d6] ">
              <div>For</div>
              <div>{planDuration} Days</div>
            </div>
          </div>
        </div>
      </div>

      <div className=" w-full md:flex-1  lg:px-[2rem] md:pt-0 pt-[4rem] ">
        <div className=" w-full md:max-w-[30rem] ">
          <div className=" space-y-7 ">
            <h3 className=" text-[1.2rem] font-medium ">Contact Information</h3>
            <div className=" flex items-center border-2 border-[#bdbdbd] bg-[#4ED7F1]/10 rounded-md py-2 px-3 gap-16 w-full ">
              <div>Email</div>
              <div>{userData?.email}</div>
            </div>
          </div>

          <h3 className=" text-[1.2rem] font-medium mt-[5rem] mb-[2rem] ">
            Payment Method
          </h3>
          <Elements stripe={stripePromise}>
            <Form
              selectedPlan={selectedPlan}
              planDuration={planDuration}
              planPrice={planPrice}
            />
          </Elements>
        </div>
      </div>
    </div>
  );
};

const Overview = () => {
  return (
    <div className=" max-w-[25rem] mx-auto pt-[10rem] ">
      <div>
        <Image
          src={PlanIcon}
          alt="Plan icon"
          className=" w-[13rem] mx-auto object-contain "
        />
      </div>
      <div className=" max-w-[30rem] text-center mx-auto mt-[2rem] ">
        <div className=" text-[1.3rem] lg:text-[1.5rem] text-[#d1d1d1] font-semibold ">
          Step 2 of 3
        </div>
        <h3 className=" text-[2rem] lg:text-[3rem] font-bold leading-tight text-[#F4F1ED] ">
          Choose your plan
        </h3>
      </div>

      <div className=" mt-[2rem] space-y-3 w-fit mx-auto ">
        <div className=" flex items-center gap-3 ">
          <div className=" text-[1.3rem] text-[#D6BFA7] ">
            <GiCheckMark />
          </div>
          <p className=" text-[1.1rem] text-[#cac8c6] ">
            No commitments, cancel anytime.
          </p>
        </div>
        <div className=" flex items-center gap-3 ">
          <div className=" text-[1.3rem] text-[#D6BFA7] ">
            <GiCheckMark />
          </div>
          <p className=" text-[1.1rem] text-[#cac8c6] ">
            No commitments, cancel anytime.
          </p>
        </div>
        <div className=" flex items-center gap-3 ">
          <div className=" text-[1.3rem] text-[#D6BFA7] ">
            <GiCheckMark />
          </div>
          <p className=" text-[1.1rem] text-[#cac8c6] ">
            No commitments, cancel anytime.
          </p>
        </div>
        <div className=" flex items-center gap-3 ">
          <div className=" text-[1.3rem] text-[#D6BFA7] ">
            <GiCheckMark />
          </div>
          <p className=" text-[1.1rem] text-[#cac8c6] ">
            No commitments, cancel anytime.
          </p>
        </div>
      </div>
      <div className=" mt-[2rem] ">
        <Link
          href={`/planer`}
          className=" bg-[#D6BFA7] text-[#000] hover:bg-[#fff] transition-colors duration-300 ease-in-out w-full py-2 rounded-md block text-center font-medium text-[1.1rem] mx-auto cursor-pointer "
        >
          Next
        </Link>
      </div>
    </div>
  );
};

const Plans: React.FC<PlansProps> = ({ selectedPlan, setSelectedPlan }) => {
  const { userData } = useData();
  const points = [
    "Featured placement on homepage & discovery sections",
    "Highlighted in the ScandiFans newsletter",
    "Boosted visibility in search results",
    "Priority support",
    "Increased profile reach across partner platforms",
  ];

  const freePlanPoints = [
    "Visible on homepage under the discovery line",
    "Position boosted based on profile views and reactions",
    "Standard profile listing with limited exposure",
    "Can showcase content and receive engagement",
    "Access to platform features with basic visibility",
  ];

  const plans: Plan[] = [
    {
      day: 0,
      price: 0,
      text: "Free",
      priceId: ""
    },
    {
      day: 7,
      price: 490,
      text: "Best for testing exposure",
      priceId: process.env.NEXT_PUBLIC_PRICEID_1
    },
    // {
    //   day: 15,
    //   price: 799,
    //   text: "Great value for two weeks",
    // },
    {
      day: 30,
      price: 990,
      text: "Most popular",
      priceId: process.env.NEXT_PUBLIC_PRICEID_2
    },
    // {
    //   day: 60,
    //   price: 2299,
    //   text: "Save more",
    // },
    {
      day: 90,
      price: 2490,
      text: "Ideal for serious growth",
      priceId: process.env.NEXT_PUBLIC_PRICEID_3
    },
    {
      day: 180,
      price: 4990,
      text: "Best long-term investment",
      priceId: process.env.NEXT_PUBLIC_PRICEID_4
    },
    // {
    //   day: 365,
    //   price: 4499,
    //   text: "Maximum savings for a year",
    // },
  ];
  // const [durationOpen, setDurationOpen] = useState(false);

  const durationRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        durationRef.current &&
        !durationRef.current.contains(event.target as Node)
      ) {
        // setDurationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const settings = {
    dots: true,
    className: "center",
    infinite: true,
    centerPadding: "80px",
    slidesToShow: 4,
    swipeToSlide: true,
    arrows: false,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
        },
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 2,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
        },
      },
    ],
  };

  return (
    <div className=" pt-[2rem] lg:pt-[5rem] ">
      <div className=" text-center ">
        <div className=" text-[1.5rem] text-[#d1d1d1] font-semibold ">
          Step 3 of 3
        </div>
        <div className=" max-w-[50rem] mx-auto ">
          <h2 className=" text-[2rem] lg:text-[3rem] font-bold  leading-tight mt-[.5rem] mb-[1.5rem] ">
            Boost your profile with ScandiFans Promotion Packages
          </h2>
          <p className=" lg:text-lg text-gray-300 ">
            Want more traffic, visibility, and subscribers? Our promotion packages are designed to push your profile to the top of ScandiFans — making you more discoverable, increasing your chances of success, and automatically renewing after your chosen plan ends.
          </p>
        </div>
      </div>

      {/* <div>
        {
          plans.map((plan, idx) => (
            <div key={idx}>
              <div className=" flex items-center justify-between ">
                <div>
                  <div>{plan.text}</div>
                  <div>{plan.day}</div>
                </div>
                <div>
                  <GiCheckMark />
                </div>
              </div>
            </div>
          ))
        }
      </div> */}

      <div className="slider-container mt-[3rem] pb-10 ">
        <Slider {...settings}>
          {plans.map((plan, idx) => (
            <div
              onClick={() => setSelectedPlan(plan)}
              key={idx}
              className=" w-[20rem] px-2 cursor-pointer "
            >
              <div
                className={` ${
                  selectedPlan.text === plan.text
                    ? "border-[#D6BFA7]"
                    : "border-[#333333]"
                } border-2  hover:border-[#D6BFA7] p-[1rem] rounded-xl flex flex-col justify-between h-[11rem] transition-all duration-300 ease-in-out `}
              >
                <div className=" flex items-center justify-between ">
                  <div className=" space-y-1 ">
                    <div className=" text-sm text-[#D6BFA7] ">{plan.text}</div>
                    <div className=" text-[1.5rem] leading-tight ">
                      {plan.day === 0 ? (
                        "Current Plan"
                      ) : (
                        <span>{plan.day} Days</span>
                      )}
                    </div>
                  </div>
                  {selectedPlan.text === plan.text && (
                    <div className=" text-[#D6BFA7] text-[1.4rem] ">
                      <GiCheckMark />
                    </div>
                  )}
                </div>
                <div className=" text-[1.2rem] ">Nok {plan.price}</div>
              </div>
            </div>
          ))}
        </Slider>
      </div>

      <div className=" mt-[2rem] flex  ">
        <div className=" border-2 border-[#333333] text-[#cac8c6] w-[25rem] mx-auto px-[2rem] pb-[1rem] rounded-xl relative overflow-hidden ">
          {/* <div className=" absolute w-2 h-2 rounded-full bg-[#4ED7F1] top-5 left-5 "></div>
          <div className=" absolute w-6 h-6 rounded-full bg-[#4ED7F1] top-16 -left-3 "></div>
          <div className=" absolute w-6 h-6 rounded-full bg-[#d3d4d4] top-16 -right-3 "></div>
          <div className=" absolute w-4 h-4 rounded-full bg-[#4ED7F1] top-[10rem] left-[3rem] "></div>
          <div className=" absolute w-4 h-4 rounded-full bg-[#4ED7F1] top-[10rem] right-[3rem] "></div>
          <div className=" absolute w-3 h-3 rounded-full bg-[#4ED7F1] top-[3rem] right-[2rem] "></div> */}

          <div className=" mt-[3rem] space-y-3 ">
            {selectedPlan.price === 0 && selectedPlan.day === 0
              ? freePlanPoints.map((point, idx) => (
                  <div key={idx} className=" flex gap-3 ">
                    <div className=" text-[1.3rem] text-[#D6BFA7] mt-1 ">
                      <GiCheckMark />
                    </div>
                    <p className=" text-[1.1rem] text-[#F4F1ED] ">{point}</p>
                  </div>
                ))
              : points.map((point, idx) => (
                  <div key={idx} className=" flex gap-3 ">
                    <div className=" text-[1.3rem] text-[#D6BFA7] mt-1 ">
                      <GiCheckMark />
                    </div>
                    <p className=" text-[1.1rem] text-[#F4F1ED] ">{point}</p>
                  </div>
                ))}
          </div>

          <div className=" pt-[5rem] w-full ">
            <Link
              href={`${
                selectedPlan.day === 0 && selectedPlan.price === 0
                  ? `/profile/${userData._id}`
                  : `/planer?query=payment&duration=${selectedPlan.day}&price=${selectedPlan.price}`
              }`}
              className=" w-full py-2 block text-center rounded-md px-10 bg-[#D6BFA7] text-[#000] font-medium text-[1.1rem] "
            >
              Next
            </Link>
          </div>
        </div>

        {/* <div className=" flex justify-end flex-1 ">
          <div className="w-[10rem] relative space-y-2 " ref={durationRef}>
            <div
              className="w-full px-4 py-2 border-2 border-[#4ED7F1] rounded-md cursor-pointer flex items-center justify-center gap-3 text-[#4ED7F1] "
              onClick={() => setDurationOpen(!durationOpen)}
            >
              <span className="  ">{selectedPlan.day} Days</span>
              <IoIosArrowDown
                className={` ${
                  durationOpen ? "rotate-180" : ""
                } transition-all duration-300 ease-in-out text-[1.1rem] `}
              />
            </div>
            {durationOpen && (
              <ul className="absolute w-full border-2 border-[#4ED7F1] rounded-lg mt-1 shadow-lg z-10 text-center ">
                {plans.map((plan, idx) => (
                  <li
                    key={idx}
                    className="px-4 py-2 hover:bg-gray-800 cursor-pointer rounded-md "
                    onClick={() => {
                      setSelectedPlan(plan);
                      setDurationOpen(false);
                    }}
                  >
                    {plan.day} Days
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div> */}
      </div>
    </div>
  );
};

const Form: React.FC<MakePaymentProps> = ({ selectedPlan, planDuration }) => {
  const { userData, setUserData } = useData();
  const [isOpen, setIsOpen] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false); 
  const countryRef = useRef<HTMLDivElement | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    country: "Norway",
    countryCode: "NO",
    address1: "",
    address2: "",
    city: "",
    postCode: "",
  });
  const router = useRouter();
  // ✅ REMOVED: const [error, setError] = useState({
  //   message: "",
  //   type: "",
  // });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };


  const countries = [
    { name: "Afghanistan", code: "AF" },
    { name: "Albania", code: "AL" },
    { name: "Algeria", code: "DZ" },
    { name: "Andorra", code: "AD" },
    { name: "Angola", code: "AO" },
    { name: "Antigua and Barbuda", code: "AG" },
    { name: "Argentina", code: "AR" },
    { name: "Armenia", code: "AM" },
    { name: "Australia", code: "AU" },
    { name: "Austria", code: "AT" },
    { name: "Azerbaijan", code: "AZ" },
    { name: "Bahamas", code: "BS" },
    { name: "Bahrain", code: "BH" },
    { name: "Bangladesh", code: "BD" },
    { name: "Barbados", code: "BB" },
    { name: "Belarus", code: "BY" },
    { name: "Belgium", code: "BE" },
    { name: "Belize", code: "BZ" },
    { name: "Benin", code: "BJ" },
    { name: "Bhutan", code: "BT" },
    { name: "Bolivia", code: "BO" },
    { name: "Bosnia and Herzegovina", code: "BA" },
    { name: "Botswana", code: "BW" },
    { name: "Brazil", code: "BR" },
    { name: "Brunei", code: "BN" },
    { name: "Bulgaria", code: "BG" },
    { name: "Burkina Faso", code: "BF" },
    { name: "Burundi", code: "BI" },
    { name: "Cabo Verde", code: "CV" },
    { name: "Cambodia", code: "KH" },
    { name: "Cameroon", code: "CM" },
    { name: "Canada", code: "CA" },
    { name: "Central African Republic", code: "CF" },
    { name: "Chad", code: "TD" },
    { name: "Chile", code: "CL" },
    { name: "China", code: "CN" },
    { name: "Colombia", code: "CO" },
    { name: "Comoros", code: "KM" },
    { name: "Congo (Congo-Brazzaville)", code: "CG" },
    { name: "Costa Rica", code: "CR" },
    { name: "Croatia", code: "HR" },
    { name: "Cuba", code: "CU" },
    { name: "Cyprus", code: "CY" },
    { name: "Czech Republic", code: "CZ" },
    { name: "Democratic Republic of the Congo", code: "CD" },
    { name: "Denmark", code: "DK" },
    { name: "Djibouti", code: "DJ" },
    { name: "Dominica", code: "DM" },
    { name: "Dominican Republic", code: "DO" },
    { name: "Ecuador", code: "EC" },
    { name: "Egypt", code: "EG" },
    { name: "El Salvador", code: "SV" },
    { name: "Equatorial Guinea", code: "GQ" },
    { name: "Eritrea", code: "ER" },
    { name: "Estonia", code: "EE" },
    { name: "Eswatini", code: "SZ" },
    { name: "Ethiopia", code: "ET" },
    { name: "Fiji", code: "FJ" },
    { name: "Finland", code: "FI" },
    { name: "France", code: "FR" },
    { name: "Gabon", code: "GA" },
    { name: "Gambia", code: "GM" },
    { name: "Georgia", code: "GE" },
    { name: "Germany", code: "DE" },
    { name: "Ghana", code: "GH" },
    { name: "Greece", code: "GR" },
    { name: "Grenada", code: "GD" },
    { name: "Guatemala", code: "GT" },
    { name: "Guinea", code: "GN" },
    { name: "Guinea-Bissau", code: "GW" },
    { name: "Guyana", code: "GY" },
    { name: "Haiti", code: "HT" },
    { name: "Honduras", code: "HN" },
    { name: "Hungary", code: "HU" },
    { name: "Iceland", code: "IS" },
    { name: "India", code: "IN" },
    { name: "Indonesia", code: "ID" },
    { name: "Iran", code: "IR" },
    { name: "Iraq", code: "IQ" },
    { name: "Ireland", code: "IE" },
    { name: "Israel", code: "IL" },
    { name: "Italy", code: "IT" },
    { name: "Jamaica", code: "JM" },
    { name: "Japan", code: "JP" },
    { name: "Jordan", code: "JO" },
    { name: "Kazakhstan", code: "KZ" },
    { name: "Kenya", code: "KE" },
    { name: "Kiribati", code: "KI" },
    { name: "Kuwait", code: "KW" },
    { name: "Kyrgyzstan", code: "KG" },
    { name: "Laos", code: "LA" },
    { name: "Latvia", code: "LV" },
    { name: "Lebanon", code: "LB" },
    { name: "Lesotho", code: "LS" },
    { name: "Liberia", code: "LR" },
    { name: "Libya", code: "LY" },
    { name: "Liechtenstein", code: "LI" },
    { name: "Lithuania", code: "LT" },
    { name: "Luxembourg", code: "LU" },
    { name: "Madagascar", code: "MG" },
    { name: "Malawi", code: "MW" },
    { name: "Malaysia", code: "MY" },
    { name: "Maldives", code: "MV" },
    { name: "Mali", code: "ML" },
    { name: "Malta", code: "MT" },
    { name: "Marshall Islands", code: "MH" },
    { name: "Mauritania", code: "MR" },
    { name: "Mauritius", code: "MU" },
    { name: "Mexico", code: "MX" },
    { name: "Micronesia", code: "FM" },
    { name: "Moldova", code: "MD" },
    { name: "Monaco", code: "MC" },
    { name: "Mongolia", code: "MN" },
    { name: "Montenegro", code: "ME" },
    { name: "Morocco", code: "MA" },
    { name: "Mozambique", code: "MZ" },
    { name: "Myanmar", code: "MM" },
    { name: "Namibia", code: "NA" },
    { name: "Nauru", code: "NR" },
    { name: "Nepal", code: "NP" },
    { name: "Netherlands", code: "NL" },
    { name: "New Zealand", code: "NZ" },
    { name: "Nicaragua", code: "NI" },
    { name: "Niger", code: "NE" },
    { name: "Nigeria", code: "NG" },
    { name: "North Korea", code: "KP" },
    { name: "North Macedonia", code: "MK" },
    { name: "Norway", code: "NO" },
    { name: "Oman", code: "OM" },
    { name: "Pakistan", code: "PK" },
    { name: "Palau", code: "PW" },
    { name: "Palestine State", code: "PS" },
    { name: "Panama", code: "PA" },
    { name: "Papua New Guinea", code: "PG" },
    { name: "Paraguay", code: "PY" },
    { name: "Peru", code: "PE" },
    { name: "Philippines", code: "PH" },
    { name: "Poland", code: "PL" },
    { name: "Portugal", code: "PT" },
    { name: "Qatar", code: "QA" },
    { name: "Romania", code: "RO" },
    { name: "Russia", code: "RU" },
    { name: "Rwanda", code: "RW" },
    { name: "Saint Kitts and Nevis", code: "KN" },
    { name: "Saint Lucia", code: "LC" },
    { name: "Saint Vincent and the Grenadines", code: "VC" },
    { name: "Samoa", code: "WS" },
    { name: "San Marino", code: "SM" },
    { name: "Sao Tome and Principe", code: "ST" },
    { name: "Saudi Arabia", code: "SA" },
    { name: "Senegal", code: "SN" },
    { name: "Serbia", code: "RS" },
    { name: "Seychelles", code: "SC" },
    { name: "Sierra Leone", code: "SL" },
    { name: "Singapore", code: "SG" },
    { name: "Slovakia", code: "SK" },
    { name: "Slovenia", code: "SI" },
    { name: "Solomon Islands", code: "SB" },
    { name: "Somalia", code: "SO" },
    { name: "South Africa", code: "ZA" },
    { name: "South Korea", code: "KR" },
    { name: "South Sudan", code: "SS" },
    { name: "Spain", code: "ES" },
    { name: "Sri Lanka", code: "LK" },
    { name: "Sudan", code: "SD" },
    { name: "Suriname", code: "SR" },
    { name: "Sweden", code: "SE" },
    { name: "Switzerland", code: "CH" },
    { name: "Syria", code: "SY" },
    { name: "Tajikistan", code: "TJ" },
    { name: "Tanzania", code: "TZ" },
    { name: "Thailand", code: "TH" },
    { name: "Timor-Leste", code: "TL" },
    { name: "Togo", code: "TG" },
    { name: "Tonga", code: "TO" },
    { name: "Trinidad and Tobago", code: "TT" },
    { name: "Tunisia", code: "TN" },
    { name: "Turkey", code: "TR" },
    { name: "Turkmenistan", code: "TM" },
    { name: "Tuvalu", code: "TV" },
    { name: "Uganda", code: "UG" },
    { name: "Ukraine", code: "UA" },
    { name: "United Arab Emirates", code: "AE" },
    { name: "United Kingdom", code: "GB" },
    { name: "United States", code: "US" },
    { name: "Uruguay", code: "UY" },
    { name: "Uzbekistan", code: "UZ" },
    { name: "Vanuatu", code: "VU" },
    { name: "Vatican City", code: "VA" },
    { name: "Venezuela", code: "VE" },
    { name: "Vietnam", code: "VN" },
    { name: "Yemen", code: "YE" },
    { name: "Zambia", code: "ZM" },
    { name: "Zimbabwe", code: "ZW" },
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
    <div>
      <div className=" space-y-10 ">
        <div className=" space-y-2 ">
          <label htmlFor="">Card Information</label>
          {userData?._id && userData?.email && userData?.token ? (
            <div className=" border-2 border-[#cac8c6] bg-[#4ED7F1]/5 rounded-md mb-4">
              <div className=" p-4 border-b-2 border-[#cac8c6] ">
                <CardNumberElement
                  options={{
                    style: {
                      base: {
                        fontSize: "16px",
                        color: "#fff",
                        "::placeholder": {
                          color: "#9b9b9b",
                        },
                        iconColor: "#4ED7F1",
                        backgroundColor: "transparent",
                      },
                      invalid: {
                        color: "#ff6b6b",
                        iconColor: "#ff6b6b",
                      },
                    },
                    showIcon: true,
                    placeholder: "1234 1234 1234 1234",
                  }}
                />
              </div>
  
              <div className="flex gap-3 ">
                <div className="flex-1 p-3 border-r-2 border-[#cac8c6] ">
                  <CardExpiryElement
                    options={{
                      style: {
                        base: {
                          fontSize: "16px",
                          color: "#fff",
                          "::placeholder": {
                            color: "#9b9b9b",
                          },
                        },
                      },
                    }}
                  />
                </div>
                <div className="flex-1 p-3 ">
                  <CardCvcElement
                    options={{
                      style: {
                        base: {
                          fontSize: "16px",
                          color: "#fff",
                          "::placeholder": {
                            color: "#9b9b9b",
                          },
                        },
                      },
                    }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="text-red-500 p-4 border-2 border-red-500 rounded-md">
              Please log in to continue with payment
            </div>
          )}
        </div>
  
        <div className=" space-y-2 ">
          <label htmlFor="">Cardholder Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Full name on card"
            className=" outline-none border-2 rounded-md text-[1.1rem] text-[#fff] border-[#cac8c6] w-full py-2 bg-transparent px-3 "
          />
        </div>
  
        <div className=" space-y-2 ">
          <label htmlFor="">Country or region</label>
          <div className=" border-2 border-[#cac8c6] rounded-md ">
            <div
              className=" relative text-center border-b-2 border-[#cac8c6] "
              ref={countryRef}
            >
              <div
                className="w-full px-3 py-2 cursor-pointer flex items-center justify-between gap-3 text-[#d1d1d1] "
                onClick={() => setIsOpen(!isOpen)}
              >
                <span>{formData.country}</span>
                <IoIosArrowDown
                  className={` ${
                    isOpen ? "rotate-180" : ""
                  } transition-all duration-300 ease-in-out text-[1.1rem] `}
                />
              </div>
              {isOpen && (
                <ul className="absolute w-full border-2 border-gray-700 rounded-lg mt-1 shadow-lg z-10 bg-gray-700 max-h-[15rem] overflow-y-auto custom-scrollbar ">
                  {countries.map((country, idx) => (
                    <li
                      key={idx}
                      className="px-4 py-2 hover:bg-gray-800 cursor-pointer rounded-md "
                      onClick={() => {
                        setFormData({
                          ...formData,
                          country: country.name,
                          countryCode: country.code,
                        });
                        setIsOpen(false);
                      }}
                    >
                      {country.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
  
            <div className=" border-b-2 border-[#cac8c6] ">
              <input
                type="text"
                placeholder="Address line 1"
                name="address1"
                value={formData.address1}
                onChange={handleChange}
                className=" w-full py-2 outline-none bg-transparent px-3  "
              />
            </div>
            <div className=" border-b-2 border-[#cac8c6] ">
              <input
                type="text"
                placeholder="Address line 2"
                name="address2"
                value={formData.address2}
                onChange={handleChange}
                className=" w-full py-2 outline-none bg-transparent px-3  "
              />
            </div>
  
            <div className=" flex border-b-2 border-[#cac8c6] ">
              <div className=" flex-1 ">
                <input
                  type="text"
                  placeholder="City"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className=" border-r-2 border-[#cac8c6] w-full py-2 outline-none bg-transparent px-3  "
                />
              </div>
              <div className=" flex-1 ">
                <input
                  type="text"
                  placeholder="Postal Code"
                  name="postCode"
                  value={formData.postCode}
                  onChange={handleChange}
                  className=" w-full py-2 outline-none bg-transparent px-3  "
                />
              </div>
            </div>
          </div>
        </div>
  
        {userData?._id && userData?.email && userData?.token ? (
          <CheckoutForm 
            formData={formData}
            selectedPlan={selectedPlan}
            planDuration={planDuration}
            userData={userData as {
              _id: string;
              email: string;
              token: string;
              isPlanActive?: boolean;
              planDuration?: string | number;
              [key: string]: unknown;
            }}
            setUserData={setUserData}
            setShowSuccessModal={setShowSuccessModal}
          />
        ) : null}
      </div>

      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-[#1B0206] to-[#2C040B] border-2 border-[#D6BFA7] rounded-xl p-8 max-w-md mx-4 text-center">
            <div className="text-[#D6BFA7] text-6xl mb-4">✅</div>
            <h2 className="text-2xl font-bold mb-2 text-[#F4F1ED]">Transaction Successful!</h2>
            <p className="text-[#cac8c6] mb-6">Your subscription has been activated</p>
            <button 
              onClick={() => router.push(`/profile/${userData?._id}/membership`)}
              className="bg-[#D6BFA7] text-[#000] px-8 py-3 rounded-lg hover:bg-[#fff] transition-colors duration-300 font-medium"
            >
              Continue to Profile
            </button>
          </div>
        </div>
      )}
    </div>
  );
  
  interface CheckoutFormProps {
    formData: {
      name: string;
      country: string;
      countryCode: string;
      address1: string;
      address2: string;
      city: string;
      postCode: string;
    };
    selectedPlan: {
      day: number;
      price: number;
      text: string;
      priceId: string | undefined;
    };
    planDuration: string;
    userData: {
      _id: string;           
      email: string;         
      token: string;         
      isPlanActive?: boolean;
      planDuration?: string | number;
      [key: string]: unknown;  
    };
    setUserData: (data: {
      _id: string;           
      email: string;         
      token: string;         
      isPlanActive: boolean;
      planDuration: string | number;
      [key: string]: unknown;
    }) => void;  
    setShowSuccessModal: (show: boolean) => void; 
  }

  function CheckoutForm({ 
    formData, 
    selectedPlan, 
    planDuration, 
    userData, 
    setUserData, 
    setShowSuccessModal 
  }: CheckoutFormProps) {
    const stripe = useStripe();
    const elements = useElements();
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState({
      message: "",
      type: "",
    });
  
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      setError({ type: "", message: "" });
  
      if (!stripe || !elements) {
        setError({
          type: "ERROR",
          message: "Stripe has not loaded yet.",
        });
        setIsLoading(false);
        return;
      }
  
      if (!selectedPlan.priceId || !planDuration) {
        setError({ type: "ERROR", message: "Something went wrong" });
        setIsLoading(false);
        return;
      }
  
      const cardElement = elements.getElement(CardNumberElement);
      if (!cardElement) {
        setError({ type: "ERROR", message: "Card input not found." });
        setIsLoading(false);
        return;
      }
  
      try {
        const { paymentMethod, error: pmError } =
          await stripe.createPaymentMethod({
            type: "card",
            card: cardElement,
            billing_details: {
              name: formData.name,
              email: userData?.email,
              address: {
                line1: formData.address1,
                line2: formData.address2,
                city: formData.city,
                postal_code: formData.postCode,
                country: formData.countryCode,
              },
            },
          });
  
        if (pmError || !paymentMethod) {
          setError({
            type: "ERROR",
            message: pmError?.message || "Failed to create payment method.",
          });
          setIsLoading(false);
          return;
        }
  
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/${userData?._id}/payment/create-subscription`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${userData?.token}`,
            },
            body: JSON.stringify({
              paymentMethodId: paymentMethod.id,
              priceId: selectedPlan.priceId,
              planDuration,
            }),
          }
        );
  
        const data = await res.json();
  
        if (!res.ok || !data.success) {
          setError({
            type: "ERROR",
            message: data?.message || "Subscription failed.",
          });
          setIsLoading(false);
          return;
        }
  
        if (data.requiresConfirmation && data.clientSecret) {
          console.log("🔐 3D Secure authentication required");
          
          const { error: confirmError, paymentIntent } =
            await stripe.confirmCardPayment(data.clientSecret);
  
          if (confirmError) {
            setError({
              type: "ERROR",
              message: confirmError.message || "Payment authentication failed.",
            });
            setIsLoading(false);
            return;
          }
  
          if (paymentIntent?.status === "succeeded") {
            console.log("✅ 3D Secure completed successfully");
            handlePaymentSuccess();
          } else if (paymentIntent?.status === "requires_action") {
            setError({
              type: "ERROR",
              message: "Payment requires additional authentication. Please try again.",
            });
            setIsLoading(false);
            return;
          } else {
            setError({
              type: "ERROR",
              message: "Payment was not completed. Please try again.",
            });
            setIsLoading(false);
            return;
          }
        } else {
          console.log("✅ Payment succeeded without 3D Secure");
          handlePaymentSuccess();
        }
  
      } catch (err: unknown) {
        console.error("Subscription error:", err);
  
        let message = "Something went wrong. Please try again later.";
        if (err instanceof Error) {
          message = err.message;
        }
  
        setError({ type: "ERROR", message });
        setIsLoading(false);
      }
    };

    const handlePaymentSuccess = () => {
      setSuccess(true);
      setIsLoading(false);
    
      setUserData({
        ...userData,
        isPlanActive: true,
        planDuration: planDuration,  
      });
    
      setShowSuccessModal(true);
    
      console.log("✅ Subscription complete!");
    };
    
    return (
      <form onSubmit={handleSubmit}>
        <div className=" min-h-[1rem] my-[1rem] ">
          {error.type && error.message && (
            <div
              className={` ${
                error.type === "ERROR" ? "text-red-500" : "text-green-500"
              } `}
            >
              {error.message}
            </div>
          )}
        </div>
  
        <div>
          <button 
            type="submit"
            disabled={!stripe || isLoading || success}
            className="relative w-full h-[3rem] px-5 bg-[#D6BFA7] rounded-md text-[#000] overflow-hidden disabled:opacity-50"
          >
            <div className="flex font-medium items-center justify-center w-full h-full transition-all duration-300 ease-in-out">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-[#000] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : success ? (
                <div className="flex items-center justify-center gap-2 text-green-600 ">
                  <GiCheckMark className="" />
                  <span>Success</span>
                </div>
              ) : (
                <span>Subscribe</span>
              )}
            </div>
          </button>
        </div>
      </form>
    );
  }
};