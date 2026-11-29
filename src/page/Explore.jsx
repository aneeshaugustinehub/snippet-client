import { useState } from "react";
import { FiSearch } from "react-icons/fi";
import { HiOutlinePhoto } from "react-icons/hi2";
import { trends, news, sports, entertainment } from "../components/DemoData";
import Connect from "../components/Connect";
import axios from "axios";
import { useUser } from "../components/UserContext";

const BASE_URL = import.meta.env.VITE_BASE_URL;
const TABS = ["For you", "Trending", "News", "Sports", "Entertainment"];
// const trends = []
// const users = []
// const news = []
// const sports = []
// const entertainment = []

function TrendItem({ item }) {
  return (
    <div className="px-1 py-3 border-b border-gray-800 dark:hover:bg-gray-900 hover:bg-gray-200 cursor-pointer rounded-lg transition-colors">
      <p className="text-xs text-gray-500">{item.cat}</p>
      <p className="text-sm font-semibold text-black dark:text-white mt-0.5">
        {item.tag}
      </p>
      <p className="text-xs text-gray-500 mt-0.5">{item.posts} posts</p>
    </div>
  );
}

function NewsItem({ item }) {
  return (
    <div className="flex gap-3 px-1 py-3 border-b border-gray-800 dark:hover:bg-gray-900 hover:bg-gray-200 cursor-pointer rounded-lg transition-colors items-start">
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 mb-1">
          {item.cat} · {item.time}
        </p>
        <p className="text-sm font-medium text-black dark:text-white leading-snug">
          {item.title}
        </p>
      </div>
      <div className="w-16 h-16 rounded-xl dark:bg-gray-800 bg-gray-200 flex items-center justify-center flex-shrink-0">
        <HiOutlinePhoto className="dark:text-gray-200 text-gray-800 text-2xl" />
      </div>
    </div>
  );
}

export default function Explore() {
  const { users, usersError, usersIsLoading } = useUser();

  const [activeTab, setActiveTab] = useState("For you");
  const handleSearch = async (value) => {
    try {
      const res = await axios.get(BASE_URL + `users/search/`, {
        params: { q: value },
      });
      if (res.data) {
        setActiveTab("Search");
        return res.data;
      }
    } catch (error) {
      console.log(error);
    }
  };
  console.log(handleSearch);

  return (
    <div className="flex flex-col w-full max-w-[580px] min-h-screen border-x border-gray-800">
      {/* Search bar */}
      <div className="sticky top-0 z-10 dark:bg-black/80 bg-white/80 backdrop-blur-sm px-4 py-3 border-b border-gray-800">
        <div className="relative">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-lg" />
          <input
            type="text"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch(e.target.value);
              }
            }}
            placeholder="Search"
            className="w-full dark:bg-gray-900 rounded-full py-2.5 pl-12 pr-4 text-black dark:text-white text-sm outline-none border border-transparent focus:border-sky-500 dark:focus:bg-black focus:bg-white transition-colors placeholder-gray-500"
          />
        </div>
      </div>
      {/* Tabs */}
      <div className="flex border-b border-gray-800 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-4 text-sm font-medium whitespace-nowrap transition-colors dark:hover:bg-gray-900 hover:bg-gray-200 ${
              activeTab === tab
                ? "text-black dark:text-white border-b-2 border-sky-500"
                : "text-gray-500"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
      {/* For you */}{" "}
      {activeTab === "Search" && (
        <>
          <Connect
            users={{ }}
            // usersError={usersError}
            // usersIsLoading={usersIsLoading}
          />
        </>
      )}
      {activeTab === "For you" && (
        <>
          <div className="px-4 py-3 border-b border-gray-800">
            <h2 className="text-xl font-bold text-black dark:text-white mb-3">
              Trending now
            </h2>
            {trends.slice(0, 4).map((t, i) => (
              <TrendItem key={i} item={t} />
            ))}
          </div>
          <Connect
            users={users}
            usersError={usersError}
            usersIsLoading={usersIsLoading}
          />
          <div className="px-4 py-3">
            <h2 className="text-xl font-bold text-black dark:text-white mb-3">
              Latest news
            </h2>
            {news.slice(0, 3).map((n, i) => (
              <NewsItem key={i} item={n} />
            ))}
          </div>
        </>
      )}
      {/* Trending */}
      {activeTab === "Trending" && (
        <div className="px-4 py-3">
          <h2 className="text-xl font-bold text-black dark:text-white mb-3">
            Trending topics
          </h2>
          {trends.map((t, i) => (
            <TrendItem key={i} item={t} />
          ))}
        </div>
      )}
      {/* News */}
      {activeTab === "News" && (
        <div className="px-4 py-3">
          <h2 className="text-xl font-bold text-black dark:text-white mb-3">
            Top stories
          </h2>
          {news.map((n, i) => (
            <NewsItem key={i} item={n} />
          ))}
        </div>
      )}
      {/* Sports */}
      {activeTab === "Sports" && (
        <div className="px-4 py-3">
          <h2 className="text-xl font-bold text-black dark:text-white mb-3">
            Sports
          </h2>
          {sports.map((n, i) => (
            <NewsItem key={i} item={n} />
          ))}
        </div>
      )}
      {/* Entertainment */}
      {activeTab === "Entertainment" && (
        <div className="px-4 py-3">
          <h2 className="text-xl font-bold text-black dark:text-white mb-3">
            Entertainment
          </h2>
          {entertainment.map((n, i) => (
            <NewsItem key={i} item={n} />
          ))}
        </div>
      )}
    </div>
  );
}
