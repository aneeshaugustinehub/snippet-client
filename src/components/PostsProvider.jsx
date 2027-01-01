import axios from "axios";
import { PostsContext } from "./PostsContext";
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useUser } from "./UserContext";

const BASE_URL = import.meta.env.VITE_BASE_URL;
const POST_URL = BASE_URL + "posts/";
const POST_REPLAY_URL = BASE_URL + "posts/replay/";
const POST_LIKE_URL = BASE_URL + "posts/like/";
const POST_REPOST_URL = BASE_URL + "posts/repost/";

export const PostsProvider = ({ children }) => {
  const { user } = useUser();
  const queryClient = useQueryClient();

  const {
    data: PostItems = [],
    isLoading: isPostItemsLoading,
    error: errorPostItems,
  } = useQuery({
    queryKey: ["posts"],
    queryFn: async () => {
      const res = await axios.get(POST_URL);
      return res.data?.posts;
    },
    enabled: true,
  });

  const usePostsByUser = (username) => {
    return useQuery({
      queryKey: ["postsByUser", username],
      queryFn: async () => {
        const res = await axios.get(POST_URL + "user/" + username);
        return res.data.posts;
      },
      enabled: !!username,
    });
  };

  // const PostByID = async (id) => {
  //   if (!id) return null;
  //   try {
  //     const res = await axios.get(POST_URL + id);
  //     return res.data.posts;
  //   } catch (error) {
  //     console.error("Failed to fetch post:", error);
  //     throw error;
  //   }
  // };

  const PostByID = (id) => {
    return useQuery({
      queryKey: ["PostByID", id],
      queryFn: async () => {
        const res = await axios.get(POST_URL + id);
        return res.data.posts;
      },
      enabled: !!id,
      retry: (failureCount, error) =>
        error?.response?.status !== 404 && failureCount < 3,
    });
  };
  const PostsByIDs = (ids = []) => {
    return useQueries({
      queries: (ids ?? []).map((id) => ({
        queryKey: ["PostByID", id],
        queryFn: async () => {
          try {
            const res = await axios.get(POST_URL + id);
            return res.data.posts ?? null;
          } catch (error) {
            if (error?.response?.status === 404) return null;
            throw error;
          }
        },
        enabled: !!id,
        retry: (failureCount, error) =>
          error?.response?.status !== 404 && failureCount < 3,
      })),
      combine: (results) => ({
        data: results.map((r) => r.data).filter(Boolean),
        isLoading: results.some((r) => r.isPending),
        error: results.find((r) => r.error)?.error ?? null,
      }),
    });
  };
  const useGetReplay = (id) => {
    // console.log(id);
    return useQuery({
      queryKey: ["Replay", id],
      queryFn: async () => {
        const token = localStorage.getItem("token");
        const res = await axios.get(POST_REPLAY_URL + id, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        // console.log(res.data.posts);
        return res.data.posts;
      },
      enabled: !!id,
    });
  };

  // const CreatePost = async (Description, PostImage) => {
  //   if (!Description.trim() && !PostImage) return;
  //   try {
  //     const formData = new FormData();
  //     // formData.append("postedBy", user.userId);
  //     formData.append("Description", Description);
  //     formData.append("postImage", PostImage);
  //     await axios.post(POST_URL + user._id, formData, {
  //       headers: {
  //         "Content-Type": "multipart/form-data",
  //       },
  //     });
  //     navigate("/");
  //   } catch (error) {
  //     return error;
  //   }
  // };

  const { mutate: CreatePost } = useMutation({
    mutationFn: async ({ Description, PostImage }) => {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("Description", Description);
      formData.append("PostImage", PostImage);
      await axios.post(POST_URL, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["posts"],
      });
    },
  });

  const { mutate: CreateReplay } = useMutation({
    mutationFn: async ({ postId, ReplayText, ReplayImage }) => {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("postedBy", user?.id ?? user?._id ?? "");
      formData.append("replayText", ReplayText);
      formData.append("PostImage", ReplayImage);

      await axios.post(POST_REPLAY_URL + postId, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["Replay"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["postsByUser"] });
      queryClient.invalidateQueries({ queryKey: ["PostByID", variables?.postId] });
    },
  });

  const deletePost = useMutation({
    mutationFn: async (id) => {
      const token = localStorage.getItem("token");
      await axios.delete(POST_URL + id, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["Replay"] });
    },
  });

  const { mutate: likePost } = useMutation({
    mutationFn: async (id) => {
      const token = localStorage.getItem("token");
      const res = await axios.post(POST_LIKE_URL + id, null, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return res.data;
    },
    onSuccess: (updatedLikes, postId) => {
      queryClient.setQueryData(["posts"], (old) =>
        old?.map((p) =>
          p._id === postId ? { ...p, likedBy: updatedLikes } : p,
        ),
      );
    },
    onError: (err) => {
      console.log(err);
      return "Something went wrong";
    },
  });
  const { mutate: rePosts } = useMutation({
    mutationFn: async (id) => {
      const token = localStorage.getItem("token");
      const res = await axios.post(POST_REPOST_URL + id, null, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return res.data;
    },
    onSuccess: (updatedRePost, postId) => {
      queryClient.setQueryData(["posts"], (old) =>
        old?.map((p) =>
          p._id === postId ? { ...p, rePosts: updatedRePost } : p,
        ),
      );
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["postsByUser"] });
      queryClient.invalidateQueries({ queryKey: ["PostByID", postId] });
    },
    onError: (err) => {
      console.log(err);
      return "Something went wrong";
    },
  });

  return (
    <PostsContext.Provider
      value={{
        PostItems,
        deletePost,
        isPostItemsLoading,
        errorPostItems,
        useGetReplay,
        CreateReplay,
        CreatePost,
        usePostsByUser,
        PostByID,
        likePost,
        rePosts,
        PostsByIDs,
      }}
    >
      {children}
    </PostsContext.Provider>
  );
};
