import { useState } from "react";
import { UserContext } from "./UserContext";
import axios from "axios";
import { useQueryClient, useMutation, useQuery } from "@tanstack/react-query";

export const UserProvider = ({ children }) => {
  const BASE_URL = import.meta.env.VITE_BASE_URL;
  const USER_URL = BASE_URL + "users/";
  const USER_ID_URL = BASE_URL + "users/id/";

  const queryClient = useQueryClient();

  const {
    data: users,
    isLoading: usersIsLoading,
    error: usersError,
  } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await axios.get(USER_URL);
      return res.data;
    },
    retry: false,
  });
  const [hasToken, setHasToken] = useState(() => !!localStorage.getItem("token"));
  const {
    data: user,
    isLoading: userIsLoading,
    error: userError,
  } = useQuery({
    queryKey: ["user"],
    enabled: hasToken,

    queryFn: async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(USER_URL + "getMe", {
          headers: { Authorization: `Bearer ${token}` },
        });
        return res.data.user;
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token"); // expired or invalid token
          setHasToken(false);
        }
        throw err;
      }
    },
  });

  const GetUserByUsername = (username) => {
    return useQuery({
      queryKey: ["userByUsername", username],
      queryFn: async () => {
        const res = await axios.get(USER_URL + username);
        return res.data;
      },
    });
  };

  const GetUserById = (id) => {
    // console.log(id);
    return useQuery({
      queryKey: ["GetUserById", id],
      queryFn: async () => {
        const res = await axios.get(USER_ID_URL + id);
        return res.data;
      },
      enabled: !!id,
      retry: (failureCount, error) =>
        error?.response?.status !== 404 && failureCount < 3,
    });
  };

  const EditUserProfile = async (
    userId,
    name,
    bio,
    location,
    website,
    dob,
    profilePic,
    bannerPic,
  ) => {
    const formData = new FormData();
    formData.append("userId", userId);
    formData.append("name", name);
    formData.append("bio", bio ?? "");
    formData.append("location", location ?? "");
    formData.append("website", website ?? "");
    formData.append("dob", dob);

    if (profilePic) formData.append("profilePic", profilePic);
    if (bannerPic) formData.append("bannerPic", bannerPic);
    console.log(bannerPic, profilePic);

    try {
      const token = localStorage.getItem("token");

      await axios.put(USER_URL, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["userByUsername"] });
    } catch (error) {
      if (error.response?.status === 409) {
        let userExcited = true;
        return userExcited;
      }
      console.error("EditUserProfile error", error.response?.status || error.message);
    }
  };

  const Signup = async (email, name, sign_id, sign_password, birthday) => {
    const cleanEmail = email?.trim();
    const cleanName = name?.trim();
    const cleanUserId = sign_id?.trim();

    if (!cleanEmail || !cleanName || !cleanUserId || !sign_password || !birthday) {
      return { signup: false, message: "All fields are required" };
    }
    if (sign_password.length < 8) {
      return { signup: false, message: "Password must be at least 8 characters" };
    }
    try {
      const res = await axios.post(
        USER_URL + "register",
        {
          email: cleanEmail,
          name: cleanName,
          userId: cleanUserId,
          password: sign_password,
          dob: birthday,
        },
        {
          withCredentials: true,
        },
      );
      localStorage.setItem("token", res.data.token);
      setHasToken(true);
      queryClient.invalidateQueries({ queryKey: ["user"] });
      return res.data;
    } catch (error) {
      console.error("Signup error:", error);
      return {
        signup: false,
        message: error.response?.data?.message || "Signup failed",
      };
    }
  };

  const Login = async (userId, password) => {
    try {
      const res = await axios.post(USER_URL + "login", { userId, password });
      localStorage.setItem("token", res.data.token);
      setHasToken(true);
      await queryClient.invalidateQueries({ queryKey: ["user"] });
      return { success: true };
    } catch (error) {
      console.error("Login error:", error); // shows the real cause
      return {
        success: false,
        message: error.response?.data?.message || "Login failed",
      };
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setHasToken(false);
    queryClient.clear();
  };

  const { mutate: AddBookmark } = useMutation({
    mutationFn: async ({ postId }) => {
      const token = localStorage.getItem("token");
      await axios.put(
        USER_URL + "bookmark/",
        { postId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["user"],
      });
    },
  });

  const { mutate: onClickFollow } = useMutation({
    mutationFn: async (Id) => {
      const token = localStorage.getItem("token");
      await axios.put(
        USER_URL + "follow/",
        { Id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({
        queryKey: ["userByUsername"],
      });
    },
  });

  return (
    <UserContext.Provider
      value={{
        users,
        usersError,
        usersIsLoading,
        user,
        userError,
        userIsLoading,
        Login,
        logout,
        Signup,
        AddBookmark,
        EditUserProfile,
        GetUserById,
        onClickFollow,
        GetUserByUsername,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

// useEffect(() => {
//   const fetchUsers = async () => {
//     try {
//       const res = await axios.get(USER_URL);
//       setUsers(res.data);
//     } catch (error) {
//     }
//   };
//   fetchUsers();
// }, [USER_URL]);

// useEffect(() => {
//   const fetchUser = async () => {
//     try {
//       const localUser = JSON.parse(localStorage.getItem("user"));
//       if (localUser) {
//         const res = await axios.get(USER_URL + localUser.userId);
//         setUser(res.data);
//       }
//     } catch (error) {
//     }
//   };
//   fetchUser();
// }, [USER_URL]);

// const GetUserById = async (id) => {
//   try {
//     if (id) {
//       const res = await axios.get(USER_ID_URL + id);
//       return (res.data);
//     }
//   } catch (error) {
//   }
// };

//   const { mutate: CreatePost } = useMutation({
//   mutationFn: async ({ Description, postImage }) => {
//     const formData = new FormData();
//     formData.append("Description", Description);
//     formData.append("postImage", postImage);
//     await axios.post(POST_URL + user._id, formData);
//   },
//   onSuccess: () => {
//     queryClient.invalidateQueries({
//       queryKey: ["posts"],
//     });
//   },
// });
