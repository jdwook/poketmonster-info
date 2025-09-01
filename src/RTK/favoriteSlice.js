import { createSlice, createSelector } from "@reduxjs/toolkit";
import { selectAllPokemons } from "./pokemonSlice";

const favoriteSlice = createSlice({
  name: "favorite",
  initialState: { ids: [] }, // 찜한 포켓몬 ID 배열
  reducers: {
    add: (state, action) => {
      const id = action.payload;
      if (!state.ids.includes(id)) state.ids.push(id);
    },
    remove: (state, action) => {
      const id = action.payload;
      state.ids = state.ids.filter((x) => x !== id);
    },
    toggle: (state, action) => {
      const id = action.payload;
      if (state.ids.includes(id)) {
        state.ids = state.ids.filter((x) => x !== id);
      } else {
        state.ids.push(id);
      }
    },
    // 필요시: 초기 로드/동기화를 위해 한 번에 설정하는 액션
    setAll: (state, action) => {
      state.ids = Array.isArray(action.payload) ? action.payload : [];
    },
  },
});

export const { add, remove, toggle, setAll } = favoriteSlice.actions;
export default favoriteSlice.reducer;

// -----------------------------
// selectors
// -----------------------------
export const selectFavoriteIds = (state) => state.favorite.ids;
export const selectIsFavorite = (state, id) => state.favorite.ids.includes(id);

// ✅ 전역 메모 셀렉터 (한 곳에서만 쓸 땐 이걸로 충분)
export const selectFavoritePokemons = createSelector(
  [selectAllPokemons, selectFavoriteIds],
  (all, ids) => all.filter((p) => ids.includes(p.id))
);

// ✅ 여러 컴포넌트에서 동시에 써도 안전한 팩토리 셀렉터
export const makeSelectFavoritePokemons = () =>
  createSelector([selectAllPokemons, selectFavoriteIds],
    (all, ids) => all.filter((p) => ids.includes(p.id))
  );