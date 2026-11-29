import { Outlet } from "react-router-dom";
import NavBar from "./Navbar";

export default function SubLayout() {
  return (
    <div className="flex h-screen overflow-hidden w-full max-w-[1300px] mx-auto">
      <NavBar />
      <main className="flex-1 min-w-0 h-full overflow-y-auto pt-14 pb-14 md:pt-0 md:pb-0">
        <Outlet />
      </main>
    </div>
  );
}
