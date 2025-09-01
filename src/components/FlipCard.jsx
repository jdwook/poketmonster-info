import { useState } from "react";

export default function FlipCard({ frontImg, backImg, name }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div
      // 원근감
      style={{ perspective: 1000 }}
      className="w-full max-w-xl mx-auto"
    >
      {/* 내부 카드: preserve-3d + 회전 */}
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "1 / 1",            // 정사각형
          transformStyle: "preserve-3d",
          transition: "transform .6s ease",
          transform: flipped ? "rotateY(180deg)" : "none",
        }}
      >
        {/* 앞면 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            borderRadius: 12,
          }}
        >
          {frontImg ? (
            <img
              src={frontImg}
              alt={`${name} front`}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          ) : (
            <span className="text-sm text-gray-500">앞면 없음</span>
          )}
        </div>

        {/* 뒷면 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            borderRadius: 12,
          }}
        >
          {backImg ? (
            <img
              src={backImg}
              alt={`${name} back`}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          ) : (
            <span className="text-sm text-gray-500">뒷면 없음</span>
          )}
        </div>
      </div>

      <button
        onClick={() => setFlipped((v) => !v)}
        className="w-full px-4 py-2 mt-3 text-white bg-black rounded-lg shadow hover:bg-gray-800"
      >
        이미지 뒤집기
      </button>
    </div>
  );
}