class CommentService {
  constructor() {
    this._storageKey = "cineReviews_comments";
  }

  getByMovieId(movieId) {
    return this._loadAll()[movieId] || [];
  }

  add(movieId, { author, rating, text }) {
    const all = this._loadAll();
    if (!all[movieId]) all[movieId] = [];

    const comment = {
      id: Date.now(),
      author: author || "Anónimo",
      rating: Number(rating),
      text,
      date: new Date().toLocaleDateString("es-CO", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    };

    all[movieId].unshift(comment);
    this._saveAll(all);
    return comment;
  }

  remove(movieId, commentId) {
    const all = this._loadAll();
    if (!all[movieId]) return;
    all[movieId] = all[movieId].filter((c) => c.id !== Number(commentId));
    this._saveAll(all);
  }

  averageRating(movieId) {
    const comments = this.getByMovieId(movieId);
    if (comments.length === 0) return null;
    const sum = comments.reduce((acc, c) => acc + c.rating, 0);
    return (sum / comments.length).toFixed(1);
  }

  _loadAll() {
    try {
      return JSON.parse(localStorage.getItem(this._storageKey)) || {};
    } catch {
      return {};
    }
  }

  _saveAll(data) {
    localStorage.setItem(this._storageKey, JSON.stringify(data));
  }
}
