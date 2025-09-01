import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchAllPokemon, selectAll, selectStatus, selectError, setFavorites } from '../RTK/pokemonSlice'
import PokemonCard from '../components/PokemonCard'
import { loadFavs } from '../utils/localStorage'

export default function Main() {
  const dispatch = useDispatch()
  const list = useSelector(selectAll) || []
  const status = useSelector(selectStatus)
  const error = useSelector(selectError)

  useEffect(() => {
    if (status === 'idle') dispatch(fetchAllPokemon())
    dispatch(setFavorites(loadFavs()))
  }, [dispatch, status])

  useEffect(() => { window.scrollTo(0, 0) }, [])

  if (status === 'loading') return <div className="p-8">포켓몬 불러오는 중…</div>
  if (status === 'failed') return (
    <div className="p-8">
      <div className="mb-2 text-red-400">불러오기 실패</div>
      <pre className="text-sm whitespace-pre-wrap opacity-80">{String(error || '')}</pre>
    </div>
  )

  return (
    <section className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {list.map((p) => (
        <PokemonCard key={p.id} pokemon={p} />
      ))}
      {list.length === 0 && <div className="p-8 text-white/60">데이터가 없습니다.</div>}
    </section>
  )
}