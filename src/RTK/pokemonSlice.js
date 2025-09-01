import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit'

const TYPE_KO = {
  normal: '노말', fire: '불꽃', water: '물', grass: '풀', electric: '전기', ice: '얼음',
  fighting: '격투', poison: '독', ground: '땅', flying: '비행', psychic: '에스퍼',
  bug: '벌레', rock: '바위', ghost: '고스트', dark: '악', dragon: '드래곤',
  steel: '강철', fairy: '페어리',
}
const toKoTypes = (types) => (types || []).map((t) => TYPE_KO[t] ?? t)

async function fetchJson(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} @ ${url}`)
  return res.json()
}

// 한 번에 너무 많이 때리지 않고 25개씩 끊어서 요청 (151 ≒ 7회)
async function fetchChunk(ids) {
  const items = await Promise.all(ids.map(async (id) => {
    const [basic, species] = await Promise.all([
      fetchJson(`https://pokeapi.co/api/v2/pokemon/${id}`),
      fetchJson(`https://pokeapi.co/api/v2/pokemon-species/${id}`),
    ])

    const nameKo = species.names?.find((n) => n.language?.name === 'ko')?.name || null
    const flavorKo = species.flavor_text_entries?.find((e) => e.language?.name === 'ko')?.flavor_text
    const flavor = (flavorKo || '').replace(/\f|\n|\r/g, ' ').trim() || '설명이 없습니다.'

    return {
      id: basic.id,
      name: basic.name,                                   // 원문 이름
      nameKo,                                             // 한글 이름(있으면)
      sprites: basic.sprites,                             // 카드에서 사용
      artwork: basic.sprites?.other?.['official-artwork']?.front_default || null,
      imageFront: basic.sprites?.front_default,
      imageBack: basic.sprites?.back_default,
      types: toKoTypes(basic.types?.map((t) => t.type?.name)),

      // ✅ 단위 변환: decimeters → m, hectograms → kg
      heightM: Number((basic.height * 0.1).toFixed(1)),
      weightKg: Number((basic.weight * 0.1).toFixed(1)),

      // ✅ 특성
      abilities: (basic.abilities || [])
        .map((a) => a?.ability?.name)
        .filter(Boolean),

      // ✅ 스탯 (hp/atk/def/spa/spd/spe)
      stats: (basic.stats || []).reduce((acc, s) => {
        const map = {
          hp: 'hp',
          attack: 'atk',
          defense: 'def',
          'special-attack': 'spa',
          'special-defense': 'spd',
          speed: 'spe',
        }
        const key = map[s?.stat?.name]
        if (key) acc[key] = s.base_stat
        return acc
      }, { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }),

      // ✅ 도감 정보
      description: flavor,
      genus: (species.genera || []).find((g) => g.language?.name === 'ko')?.genus || null,
      color: species.color?.name || null,
    }
  }))
  return items
}

export const fetchAllPokemon = createAsyncThunk('pokemon/fetchAll', async () => {
  const ids = Array.from({ length: 151 }, (_, i) => i + 1)
  const CHUNK = 25
  const out = []
  for (let i = 0; i < ids.length; i += CHUNK) {
    const slice = ids.slice(i, i + CHUNK)
    const part = await fetchChunk(slice)
    out.push(...part)
  }
  return out
})

export const fetchPokemonById = createAsyncThunk('pokemon/fetchById', async (id) => {
  const [basic, species] = await Promise.all([
    fetchJson(`https://pokeapi.co/api/v2/pokemon/${id}`),
    fetchJson(`https://pokeapi.co/api/v2/pokemon-species/${id}`),
  ])
  const nameKo = species.names?.find((n) => n.language?.name === 'ko')?.name || null
  const flavorKo = species.flavor_text_entries?.find((e) => e.language?.name === 'ko')?.flavor_text
  const flavor = (flavorKo || '').replace(/\f|\n|\r/g, ' ').trim() || '설명이 없습니다.'

  return {
    id: basic.id,
    name: basic.name,
    nameKo,
    sprites: basic.sprites,
    artwork: basic.sprites?.other?.['official-artwork']?.front_default || null,
    imageFront: basic.sprites?.front_default,
    imageBack: basic.sprites?.back_default,
    types: toKoTypes(basic.types?.map((t) => t.type?.name)),

    heightM: Number((basic.height * 0.1).toFixed(1)),
    weightKg: Number((basic.weight * 0.1).toFixed(1)),

    abilities: (basic.abilities || [])
      .map((a) => a?.ability?.name)
      .filter(Boolean),

    stats: (basic.stats || []).reduce((acc, s) => {
      const map = {
        hp: 'hp',
        attack: 'atk',
        defense: 'def',
        'special-attack': 'spa',
        'special-defense': 'spd',
        speed: 'spe',
      }
      const key = map[s?.stat?.name]
      if (key) acc[key] = s.base_stat
      return acc
    }, { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }),

    description: flavor,
    genus: (species.genera || []).find((g) => g.language?.name === 'ko')?.genus || null,
    color: species.color?.name || null,
  }
})

const initialState = {
  list: [],
  byId: {},
  status: 'idle',
  error: null,
  favorites: [],
}

const pokemonSlice = createSlice({
  name: 'pokemon',
  initialState,
  reducers: {
    toggleFavorite: (state, action) => {
      const id = action.payload
      if (state.favorites.includes(id)) {
        state.favorites = state.favorites.filter((x) => x !== id)
      } else {
        state.favorites.push(id)
      }
    },
    setFavorites: (state, action) => {
      state.favorites = action.payload || []
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllPokemon.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchAllPokemon.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.list = action.payload
        state.byId = Object.fromEntries(action.payload.map((p) => [p.id, p]))
      })
      .addCase(fetchAllPokemon.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error?.message || '불러오기 실패'
      })
      .addCase(fetchPokemonById.fulfilled, (state, action) => {
        const p = action.payload
        state.byId[p.id] = p
        const idx = state.list.findIndex((x) => x.id === p.id)
        if (idx === -1) state.list.push(p)
        else state.list[idx] = p
      })
  },
})

export const { toggleFavorite, setFavorites } = pokemonSlice.actions

// selectors
export const selectAllPokemons = (state) => state.pokemon.list
export const selectPokemonById = (state, id) =>
  state.pokemon.byId[id] ?? state.pokemon.list.find((p) => p.id === id)
export const selectAll = (state) => state.pokemon.list
export const selectStatus = (state) => state.pokemon.status
export const selectError = (state) => state.pokemon.error
export const selectById = (id) => (state) => state.pokemon.byId[id]
export const selectFavorites = (state) => state.pokemon.favorites
export const selectFavoriteList = createSelector(
  [selectAll, selectFavorites],
  (list, favIds) => list.filter((p) => favIds.includes(p.id))
)

export default pokemonSlice.reducer