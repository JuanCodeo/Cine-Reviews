class MovieApi {
  constructor(baseUrl) {
    this._base = baseUrl;
  }

  async _get(path) {
    const response = await fetch(`${this._base}${path}`);
    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }
    return response.json();
  }

  getAll()            { return this._get("/api-movies"); }
  getById(id)         { return this._get(`/api-movies/${id}`); }
  getByGenre(genre)   { return this._get(`/api-movies/genre/${encodeURIComponent(genre)}`); }
  getByYear(year)     { return this._get(`/api-movies/year/${year}`); }
  getByStars(stars)   { return this._get(`/api-movies/stars/${stars}`); }
  getLimit(n)         { return this._get(`/api-movies/limit/${n}`); }
}
