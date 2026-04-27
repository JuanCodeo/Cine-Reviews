class FavoriteService {
  constructor() {
    this._storageKey = "cineReviews_favorites";
  }

  getAll() {
    try {
      return JSON.parse(localStorage.getItem(this._storageKey)) || [];
    } catch {
      return [];
    }
  }

  isFavorite(movieId) {
    return this.getAll().includes(Number(movieId));
  }

  toggle(movieId) {
    const id = Number(movieId);
    let favorites = this.getAll();
    favorites = favorites.includes(id)
      ? favorites.filter((f) => f !== id)
      : [...favorites, id];
    localStorage.setItem(this._storageKey, JSON.stringify(favorites));
    return this.isFavorite(id);
  }
}
