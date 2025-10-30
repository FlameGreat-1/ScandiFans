import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "thumbs.onlyfans.com",
        pathname: "/**",
      },
       {
        protocol: "https",
        hostname: "public.onlyfans.com",
        pathname: "/**", 
      },
    ],
  },
};

export default nextConfig;
