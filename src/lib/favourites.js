const KEY = 'pour_favourites'

export function getFavourites() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}

export function addFavourite(cocktail) {
  const favs = getFavourites()
  if (favs.some(f => f.id === cocktail.id)) return
  favs.push({ ...cocktail, isDatabase: true })
  localStorage.setItem(KEY, JSON.stringify(favs))
}

export function removeFavourite(id) {
  const favs = getFavourites().filter(f => f.id !== id)
  localStorage.setItem(KEY, JSON.stringify(favs))
}

export function isFavourite(id) {
  return getFavourites().some(f => f.id === id)
}
