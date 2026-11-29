import Connect from "../components/Connect";
import Happening from "../components/Happening";
import News from "../components/News";
import { useUser } from "../components/UserContext";

export default function Sidebar() {
  const { user, users, usersError, usersIsLoading } = useUser();

  return (
    <div
      className={`${user ? `sidebar overflow-x-hidden w-[400px] lg:block hidden border-l border-gray-800` : `hidden`}`}
    >
      <News />
      <div className="border border-gray-800 my-2 mx-4 rounded-2xl">
        <Connect
          users={users}
          usersError={usersError}
          usersIsLoading={usersIsLoading}
        />
      </div>
      <Happening />
    </div>
  );
}
