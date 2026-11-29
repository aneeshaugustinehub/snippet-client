import { Outlet } from "react-router-dom";
import NavBar from "../layout/Navbar";
import Sidebar from "../layout/Sidebar";

export default function MainLayout() {
  return (
    <div className="flex h-screen overflow-hidden w-full max-w-[1300px] mx-auto">
      <NavBar />
      <main className="flex-1 overflow-y-auto pb-16 pt-14 md:pt-0 md:pb-0">
        <Outlet />
      </main>
      <Sidebar />
    </div>
  );
}
