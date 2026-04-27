class UIRenderer {
  renderMovieCard(movie, isFav = false) {
    const favIcon = isFav ? "bi-heart-fill text-danger" : "bi-heart";
    const stars   = this._renderStars(movie.stars);

    return `
      <div class="col-6 col-sm-6 col-md-4 mb-4">
        <div class="card movie-card h-100 shadow-sm">
          <div class="card-img-wrapper position-relative">
            <img
              src="${movie.image_url}"
              class="card-img-top movie-poster img-fluid"
              alt="Póster de ${this._escapeHtml(movie.title)}"
              loading="lazy"
              onerror="this.src='https://placehold.co/300x450/1a1a1a/e8e8e8?text=Sin+imagen'"
            />
            <button
              class="btn btn-sm btn-light fav-btn position-absolute top-0 end-0 m-2"
              data-movie-id="${movie.id}"
              title="${isFav ? "Quitar de favoritos" : "Agregar a favoritos"}"
              aria-label="Favorito"
            >
              <i class="bi ${favIcon}"></i>
            </button>
            <div class="rating-badge position-absolute bottom-0 start-0 m-2">
              <span class="badge bg-warning text-dark">
                <i class="bi bi-star-fill"></i> ${movie.stars}
              </span>
            </div>
          </div>
          <div class="card-body d-flex flex-column">
            <h5 class="card-title fw-bold">${this._escapeHtml(movie.title)}</h5>
            <p class="text-muted small mb-1">
              <i class="bi bi-tag"></i> ${this._escapeHtml(movie.genre || "Sin género")}
              &nbsp;|&nbsp;
              <i class="bi bi-calendar3"></i> ${movie.year}
            </p>
            <div class="mb-2 text-warning small">${stars}</div>
            <p class="card-text text-secondary small flex-grow-1">
              ${this._escapeHtml((movie.description || "").substring(0, 120))}…
            </p>
            <a href="movie-detail.html?id=${movie.id}" class="btn btn-primary mt-auto">
              <i class="bi bi-play-circle"></i> Ver detalles
            </a>
          </div>
        </div>
      </div>`;
  }

  renderMovieDetail(movie, isFav, avgRating) {
    const stars = this._renderStars(movie.stars);
    const userRatingBadge = avgRating
      ? `<span class="badge bg-success ms-2 fs-6"><i class="bi bi-people-fill"></i> ${avgRating}/5 usuarios</span>`
      : `<span class="badge bg-secondary ms-2 fs-6">Sin reseñas aún</span>`;

    return `
      <div class="col-12 col-md-3 mb-4">
        <img
          src="${movie.image_url}"
          class="img-fluid rounded shadow w-100"
          alt="Póster de ${this._escapeHtml(movie.title)}"
          onerror="this.src='https://placehold.co/300x450/1a1a1a/e8e8e8?text=Sin+imagen'"
        />
      </div>

      <div class="col-12 col-md-9 mb-4">
        <h1 class="display-6 fw-bold">
          ${this._escapeHtml(movie.title)}
          <span class="text-muted fs-4">(${movie.year})</span>
        </h1>

        <div class="mb-2">
          <span class="badge bg-primary fs-6">${this._escapeHtml(movie.genre || "Sin género")}</span>
        </div>

        <div class="mb-3">
          <span class="text-warning fs-4">${stars}</span>
          <span class="badge bg-warning text-dark ms-2 fs-6">
            <i class="bi bi-star-fill"></i> ${movie.stars} / 5
          </span>
          ${userRatingBadge}
        </div>

        <h5 class="fw-semibold"><i class="bi bi-file-text"></i> Descripción</h5>
        <p class="lead">${this._escapeHtml(movie.description || "Sin descripción disponible.")}</p>

        <button
          id="fav-detail-btn"
          class="btn ${isFav ? "btn-danger" : "btn-outline-danger"} me-2"
          data-movie-id="${movie.id}"
        >
          ${this.renderFavButton(isFav)}
        </button>
        <a href="index.html" class="btn btn-outline-secondary">
          <i class="bi bi-arrow-left"></i> Volver
        </a>
      </div>`;
  }

  renderComments(comments, movieId) {
    if (comments.length === 0) {
      return `<p class="text-muted">Aún no hay reseñas. ¡Sé el primero en opinar!</p>`;
    }

    return comments
      .map((c) => {
        const stars = "★".repeat(c.rating) + "☆".repeat(5 - c.rating);
        return `
          <div class="comment-card card mb-3 border-0 shadow-sm" id="comment-${c.id}">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start">
                <div>
                  <h6 class="fw-bold mb-0 text-white">${this._escapeHtml(c.author)}</h6>
                  <small class="text-white-50">${c.date}</small>
                </div>
                <div>
                  <span class="text-warning fs-5" title="${c.rating}/5">${stars}</span>
                  <button
                    class="btn btn-sm btn-outline-danger ms-2 delete-comment-btn"
                    data-comment-id="${c.id}"
                    data-movie-id="${movieId}"
                    title="Eliminar"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </div>
              <p class="mt-2 mb-0 text-white">${this._escapeHtml(c.text)}</p>
            </div>
          </div>`;
      })
      .join("");
  }

  renderEmpty(message = "No se encontraron películas con esos criterios.") {
    return `
      <div class="col-12 text-center py-5">
        <i class="bi bi-film display-1 text-muted"></i>
        <p class="mt-3 fs-5 text-muted">${message}</p>
      </div>`;
  }

  renderError(message = "No se pudo conectar con el servidor. Intenta de nuevo.") {
    return `
      <div class="col-12 text-center py-5">
        <i class="bi bi-wifi-off display-1 text-danger"></i>
        <p class="mt-3 fs-5 text-danger fw-semibold">${message}</p>
        <button class="btn btn-outline-danger mt-2" onclick="location.reload()">
          <i class="bi bi-arrow-clockwise"></i> Reintentar
        </button>
      </div>`;
  }

  renderSpinner() {
    return `
      <div class="col-12 text-center py-5">
        <div class="spinner-border text-danger" role="status">
          <span class="visually-hidden">Cargando…</span>
        </div>
        <p class="mt-3 text-muted">Cargando películas…</p>
      </div>`;
  }

  renderGenreOptions(genres) {
    return (
      '<option value="">Todos los géneros</option>' +
      genres.map((g) => `<option value="${g}">${g}</option>`).join("")
    );
  }

  renderYearOptions(years) {
    return (
      '<option value="">Todos los años</option>' +
      years.map((y) => `<option value="${y}">${y}</option>`).join("")
    );
  }

  renderFavButton(isFav) {
    return isFav
      ? `<i class="bi bi-heart-fill text-danger me-2"></i>Quitar de favoritos`
      : `<i class="bi bi-heart me-2"></i>Agregar a favoritos`;
  }

  _renderStars(stars) {
    const full  = Math.floor(stars);
    const half  = stars % 1 >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return (
      "★".repeat(full) +
      (half ? "½" : "") +
      "☆".repeat(empty)
    );
  }

  _escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
}
