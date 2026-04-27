class MovieRepository {
  constructor(api) {
    this._api   = api;
    this._cache = null;
  }

  async getAll() {
    if (!this._cache) {
      this._cache = await this._api.getAll();
    }
    return [...this._cache];
  }

  async getById(id) {
    return this._api.getById(id);
  }

  async getAllGenres() {
    const movies = await this.getAll();
    return [...new Set(movies.map((m) => m.genre).filter(Boolean))].sort();
  }

  async getAllYears() {
    const movies = await this.getAll();
    return [...new Set(movies.map((m) => m.year))].sort((a, b) => b - a);
  }

  invalidateCache() {
    this._cache = null;
  }
}
