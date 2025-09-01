import { useDispatch, useSelector } from "react-redux";
import { add, remove, selectIsFavorite } from "../RTK/favoriteSlice";

export default function FavoriteButton({ id }) {
  const dispatch = useDispatch();
  const isFav = useSelector((s) => selectIsFavorite(s, id));

  const onClick = (e) => {
    e.stopPropagation(); 
    if (isFav) dispatch(remove(id));
    else dispatch(add(id));
  };

  return (
    <button
      aria-label="즐겨찾기"
      onClick={onClick}
      className={`fav-btn ${isFav ? "on" : ""}`}
      title={isFav ? "찜 해제" : "찜하기"}
    >
      {isFav ? "♥" : "♡"}
    </button>
  );
}