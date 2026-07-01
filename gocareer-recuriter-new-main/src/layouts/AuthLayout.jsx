import { Outlet } from "react-router-dom";
import { AuthThemeBoot } from "@/components/auth/auth-theme-boot";
import { Toaster } from "@/components/ui/sonner";

export default function AuthLayout() {
  return (
    <>
      <AuthThemeBoot />
      <Outlet />
      <Toaster richColors position="top-right" />
    </>
  );
}