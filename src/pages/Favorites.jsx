import { useSelector } from "react-redux";
import PokemonCard from "../components/PokemonCard";
import { selectFavoritePokemons } from "../RTK/favoriteSlice";

export default function Favorite() {
  const favList = useSelector(selectFavoritePokemons);

  return (
    <section className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
      {favList.map((poke) => (
        <PokemonCard key={poke.id} pokemon={poke} />
      ))}
      {!favList.length && (
        <div className="py-10 text-center text-gray-500 col-span-full">
          찜한 포켓몬이 없습니다.
        </div>
      )}
    </section>
  );
}