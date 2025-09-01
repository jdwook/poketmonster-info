import { useState, lazy, Suspense } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Header from "./components/Header";
import "./App.scss";

const Main = lazy(() => import("./pages/Main"));
const Detail = lazy(() => import("./pages/Detail"));
const Search = lazy(() => import("./pages/Search"));
const Favorite = lazy(() => import("./pages/Favorites"));

export default function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value); // onChange 이벤트 핸들링
    // 검색어에 따라 페이지 이동
    navigate(`/search?query=${encodeURIComponent(value)}`);
  };

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />
      <main className="max-w-6xl p-4 mx-auto">
        <h1 className="app-title">포켓몬 도감</h1>

        {/* 검색창 (onChange 이벤트) */}
        <div className="mb-6">
          <input
            value={searchTerm}
            onChange={handleChange}
            placeholder="포켓몬 이름을 검색하세요 (한글/영문)"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:border-black"
          />
        </div>

        <Suspense fallback={<div className="p-6 text-center">로딩 중...</div>}>
          <Routes>
            <Route path="/" element={<Navigate to="/main" replace />} />
            <Route path="/main" element={<Main />} />
            <Route path="/detail/:id" element={<Detail />} />
            <Route path="/search" element={<Search />} />
            <Route path="/favorites" element={<Favorite />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}