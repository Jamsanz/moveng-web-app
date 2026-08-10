import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    "10.90.27.67",
    "192.168.1.203",
    "7a24-2605-59c1-1b87-b710-a0c6-98a5-f9d7-a556.ngrok-free.app",
  ],
};

export default nextConfig;
