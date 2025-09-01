import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import FlipCard from "../components/FlipCard";
import { selectPokemonById, fetchPokemonById } from "../RTK/pokemonSlice";

export default function Detail() {
  const { id } = useParams();
  const numId = Number(id);
  const dispatch = useDispatch();
  const p = useSelector((s) => selectPokemonById(s, numId));

  useEffect(() => {
    if (!p && Number.isFinite(numId)) {
      dispatch(fetchPokemonById(numId));
    }
  }, [dispatch, p, numId]);

  if (!p) return <div className="p-6">데이터 로딩 중…</div>;

  const front =
    p.artwork ||
    p?.sprites?.other?.["official-artwork"]?.front_default ||
    p?.imageFront || "";
  const back = p?.imageBack || p?.sprites?.back_default || "";

  return (
    <article className="grid max-w-4xl gap-6 mx-auto md:grid-cols-2">
      {/* 이미지 */}
      <div className="p-6 bg-white shadow rounded-xl">
        <h2 className="mb-3 text-xl font-bold">
          {p.nameKo || p.name} <span className="text-gray-400">#{p.id}</span>
        </h2>
        <FlipCard frontImg={front} backImg={back} name={p.name} />
      </div>

      {/* 정보 카드 */}
      <div className="p-6 space-y-5 bg-white shadow rounded-xl">
        {/* 기본 정보 */}
        <section>
          <h3 className="mb-2 text-lg font-semibold">기본 정보</h3>
          <div className="flex flex-wrap items-center gap-2">
            {(p.types || []).map((t) => (
              <span
                key={t}
                className="inline-block px-3 py-1 text-sm text-white rounded-full bg-black/90"
              >
                {t}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 mt-3 text-sm">
            <div>키</div><div className="text-right">{p.heightM ?? '-'} m</div>
            <div>몸무게</div><div className="text-right">{p.weightKg ?? '-'} kg</div>
            <div>분류</div><div className="text-right">{p.genus || '-'}</div>
            <div>색</div><div className="text-right">{p.color || '-'}</div>
          </div>
        </section>

        {/* 특성 */}
        <section>
          <h3 className="mb-2 text-lg font-semibold">특성</h3>
          {p.abilities?.length ? (
            <div className="flex flex-wrap gap-2">
              {p.abilities.map((ab) => (
                <span key={ab} className="px-2 py-1 text-sm border rounded">
                  {ab}
                </span>
              ))}
            </div>
          ) : (
            <div className="text-sm text-gray-500">정보 없음</div>
          )}
        </section>

        {/* 스탯 */}
        <section>
          <h3 className="mb-2 text-lg font-semibold">능력치</h3>
          <StatBar label="HP" value={p.stats?.hp} />
          <StatBar label="ATK" value={p.stats?.atk} />
          <StatBar label="DEF" value={p.stats?.def} />
          <StatBar label="SPA" value={p.stats?.spa} />
          <StatBar label="SPD" value={p.stats?.spd} />
          <StatBar label="SPE" value={p.stats?.spe} />
        </section>

        {/* 설명 */}
        <section>
          <h3 className="mb-2 text-lg font-semibold">설명</h3>
          <p className="text-sm leading-6 whitespace-pre-wrap">
            {p.description || "설명이 없습니다."}
          </p>
        </section>
      </div>
    </article>
  );
}

function StatBar({ label, value = 0 }) {
  const v = Math.max(0, Math.min(255, Number(value) || 0)); // 기본스탯 상한선 기준
  const pct = (v / 255) * 100;
  return (
    <div className="mb-2">
      <div className="flex justify-between mb-1 text-sm">
        <span className="font-medium">{label}</span>
        <span>{v}</span>
      </div>
      <div className="h-2 bg-gray-200 rounded">
        <div
          className="h-2 bg-black rounded"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}