class FilterService {
  apply(movies, criteria) {
    let result = [...movies];

    if (criteria.query && criteria.query.trim() !== "") {
      result = this._filterByQuery(result, criteria.query.trim());
    }
    if (criteria.genre && criteria.genre !== "") {
      result = this._filterByGenre(result, criteria.genre);
    }
    if (criteria.year && criteria.year !== "") {
      result = this._filterByYear(result, Number(criteria.year));
    }

    return this._sort(result, criteria.sort || "stars-desc");
  }

  _filterByQuery(movies, query) {
    const q = query.toLowerCase();
    return movies.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        (m.description && m.description.toLowerCase().includes(q)) ||
        (m.genre && m.genre.toLowerCase().includes(q))
    );
  }

  _filterByGenre(movies, genre) {
    return movies.filter((m) => m.genre === genre);
  }

  _filterByYear(movies, year) {
    return movies.filter((m) => m.year === year);
  }

  _sort(movies, sortKey) {
    switch (sortKey) {
      case "stars-desc":  return movies.sort((a, b) => b.stars - a.stars);
      case "stars-asc":   return movies.sort((a, b) => a.stars - b.stars);
      case "year-desc":   return movies.sort((a, b) => b.year - a.year);
      case "year-asc":    return movies.sort((a, b) => a.year - b.year);
      case "title-asc":   return movies.sort((a, b) => a.title.localeCompare(b.title));
      case "title-desc":  return movies.sort((a, b) => b.title.localeCompare(a.title));
      default:            return movies;
    }
  }
}
