import { memo, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import FavoriteButton from "./FavoriteButton";

function PokemonCardBase({ pokemon, priority = false }) {
  const navigate = useNavigate();
  const [imgLoading, setImgLoading] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);

  const goDetail = () => navigate(`/detail/${pokemon.id}`);

  // ✅ 이미지 경로 다중 폴백
  const imgSrc = useMemo(() => {
    const s = pokemon?.sprites;
    return (
      s?.other?.["official-artwork"]?.front_default ||
      s?.other?.home?.front_default ||
      s?.other?.dream_world?.front_default ||
      s?.front_default ||
      (pokemon?.id
        ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`
        : "")
    );
  }, [pokemon]);

  const showLoader = !!imgSrc && imgLoading && !imgFailed;
  const showPlaceholder = imgFailed || !imgSrc;

  return (
    <section className="poke-card" onClick={goDetail}>
      <div className="relative">
        <FavoriteButton id={pokemon.id} />
      </div>

      <div className="flex items-center justify-center w-full aspect-square">
        {showLoader && (
          <div className="w-24 h-24 bg-gray-200 rounded-full animate-pulse" />
        )}

        {imgSrc && (
          <img
            src={imgSrc}
            alt={pokemon.name}
            decoding="async"
            loading={priority ? "eager" : "auto"}   // 첫 화면 이미지는 즉시 로딩
            fetchPriority={priority ? "high" : "auto"} // ✅ camelCase 수정
            width={256}
            height={256}
            onLoad={() => setImgLoading(false)}
            onError={() => {
              setImgLoading(false);
              setImgFailed(true);
            }}
            className="max-h-full"
            style={{ opacity: imgLoading ? 0 : 1, transition: "opacity .2s" }}
          />
        )}

        {showPlaceholder && (
          <span className="text-sm text-gray-400">이미지를 불러올 수 없어요</span>
        )}
      </div>

      <div className="mt-2 text-center">
        <p className="font-semibold">{pokemon.nameKo || pokemon.name}</p>
        <p className="text-xs text-gray-500">#{pokemon.id}</p>
      </div>
    </section>
  );
}

export default memo(PokemonCardBase);