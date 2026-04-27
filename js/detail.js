(function () {
  "use strict";

  const API_BASE       = "https://devsapihub.com";
  const api            = new MovieApi(API_BASE);
  const movieRepo      = new MovieRepository(api);
  const commentService = new CommentService();
  const favoriteService = new FavoriteService();
  const renderer       = new UIRenderer();

  async function init() {
    const params = new URLSearchParams(window.location.search);
    const id     = params.get("id");

    if (!id) {
      showError("No se especificó ninguna película.");
      return;
    }

    showSpinner();

    try {
      const movie = await movieRepo.getById(id);
      renderDetail(movie);
      renderComments(movie.id);
      bindEvents(movie);
    } catch (err) {
      showError("No se pudo cargar la película. Intenta de nuevo.");
      console.error("[CineReviews] Error al cargar detalle:", err);
    }
  }

  function showSpinner() {
    document.getElementById("detail-content").innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="spinner-border text-danger" role="status">
          <span class="visually-hidden">Cargando…</span>
        </div>
        <p class="mt-3 text-muted">Cargando película…</p>
      </div>`;
  }

  function showError(message) {
    document.getElementById("detail-content").innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="bi bi-exclamation-triangle display-1 text-danger"></i>
        <p class="mt-3 fs-4">${message}</p>
        <a href="index.html" class="btn btn-primary mt-2">Volver al inicio</a>
      </div>`;
  }

  function renderDetail(movie) {
    const backdrop = document.getElementById("movie-backdrop");
    if (backdrop) backdrop.style.backgroundImage = `url('${movie.image_url}')`;

    document.title = `${movie.title} | CineReviews`;

    const isFav    = favoriteService.isFavorite(movie.id);
    const avgRating = commentService.averageRating(movie.id);

    document.getElementById("detail-content").innerHTML =
      renderer.renderMovieDetail(movie, isFav, avgRating);
  }

  function renderComments(movieId) {
    const comments = commentService.getByMovieId(movieId);
    const avg      = commentService.averageRating(movieId);

    const container = document.getElementById("comments-list");
    if (container) container.innerHTML = renderer.renderComments(comments, movieId);

    const avgEl = document.getElementById("avg-rating-display");
    if (avgEl) avgEl.textContent = avg ? `Calificación promedio: ${avg}/5` : "Sin calificaciones aún";

    const countEl = document.getElementById("comments-count");
    if (countEl) countEl.textContent = `${comments.length} reseña${comments.length !== 1 ? "s" : ""}`;
  }

  function bindEvents(movie) {
    const form = document.getElementById("comment-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const author = document.getElementById("comment-author").value.trim();
        const rating = document.getElementById("comment-rating").value;
        const text   = document.getElementById("comment-text").value.trim();
        if (!text) return;
        commentService.add(movie.id, { author, rating, text });
        form.reset();
        renderComments(movie.id);
        syncUserBadge(movie.id);
      });
    }

    const commentsList = document.getElementById("comments-list");
    if (commentsList) {
      commentsList.addEventListener("click", (e) => {
        const btn = e.target.closest(".delete-comment-btn");
        if (btn && confirm("¿Eliminar esta reseña?")) {
          commentService.remove(btn.dataset.movieId, btn.dataset.commentId);
          renderComments(btn.dataset.movieId);
          syncUserBadge(movie.id);
        }
      });
    }

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("#fav-detail-btn");
      if (!btn) return;
      const isNowFav = favoriteService.toggle(btn.dataset.movieId);
      btn.className  = `btn ${isNowFav ? "btn-danger" : "btn-outline-danger"} me-2`;
      btn.innerHTML  = renderer.renderFavButton(isNowFav);
    });

    document.addEventListener("click", (e) => {
      const thumb = e.target.closest("[data-photo]");
      if (!thumb) return;
      const modalImg = document.getElementById("modal-photo-img");
      if (modalImg) modalImg.src = thumb.dataset.photo;
    });
  }

  function syncUserBadge(movieId) {
    const avgRating = commentService.averageRating(movieId);
    const badge     = document.querySelector(".badge.bg-success, .badge.bg-secondary");
    if (!badge) return;
    if (avgRating) {
      badge.className = "badge bg-success ms-2 fs-6";
      badge.innerHTML = `<i class="bi bi-people-fill"></i> ${avgRating}/5 usuarios`;
    } else {
      badge.className = "badge bg-secondary ms-2 fs-6";
      badge.textContent = "Sin reseñas aún";
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
