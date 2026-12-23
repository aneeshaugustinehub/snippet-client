// import { getPosts } from "../api";
import Connect from "../components/Connect";
import { useUser } from "../components/UserContext";
import Loading from "../components/Loading";
import Error from "../components/Error";

export default function ConnectPeople() {
  const { users, usersError, usersIsLoading } = useUser();
  
  if (usersIsLoading) {
    return <Loading />;
  }
  if (usersError) {
    return <Error />;
  }
  return (
    <div className="md:w-[580px]">
      <div className="flex md:w-[580px] h-30 custom-border py-2">
        <Connect users={users}/>
      </div>
    </div>
  );
}
