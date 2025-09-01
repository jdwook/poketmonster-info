import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { getRegExp } from "korean-regexp";
import PokemonCard from "../components/PokemonCard";
import { selectAllPokemons } from "../RTK/pokemonSlice";

export default function Search() {
  const [params] = useSearchParams();
  const query = (params.get("query") || "").trim();
  const list = useSelector(selectAllPokemons);

  const filtered = useMemo(() => {
    if (!query) return list;
    const koRx = getRegExp(query, { initialSearch: true, fuzzy: true });
    const enRx = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"); // 영문 fallback

    return list.filter((p) => {
      const ko = p.nameKo || p.koreanName || "";
      const en = p.name || "";
      return (ko && koRx.test(ko)) || enRx.test(en);
    });
  }, [list, query]);

  return (
    <section className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
      {filtered.map((poke) => (
        <PokemonCard key={poke.id} pokemon={poke} />
      ))}
      {!filtered.length && (
        <div className="py-10 text-center text-gray-500 col-span-full">
          검색 결과가 없습니다.
        </div>
      )}
    </section>
  );
}