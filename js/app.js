(function () {
  "use strict";

  const API_BASE      = "https://devsapihub.com";
  const api           = new MovieApi(API_BASE);
  const movieRepo     = new MovieRepository(api);
  const filterService = new FilterService();
  const favoriteService = new FavoriteService();
  const renderer      = new UIRenderer();

  const state = {
    query: "",
    genre: "",
    year:  "",
    sort:  "stars-desc",
    showFavoritesOnly: false,
    allMovies: [],
  };

  const movieGrid    = document.getElementById("movie-grid");
  const searchInput  = document.getElementById("search-input");
  const genreSelect  = document.getElementById("genre-select");
  const yearSelect   = document.getElementById("year-select");
  const sortSelect   = document.getElementById("sort-select");
  const favToggleBtn = document.getElementById("fav-toggle-btn");
  const resultsCount = document.getElementById("results-count");

  async function init() {
    movieGrid.innerHTML = renderer.renderSpinner();
    try {
      state.allMovies = await movieRepo.getAll();
      await populateFilters();
      render();
      bindEvents();
    } catch (err) {
      movieGrid.innerHTML = renderer.renderError();
      console.error("[CineReviews] Error al cargar películas:", err);
    }
  }

  async function populateFilters() {
    const [genres, years] = await Promise.all([
      movieRepo.getAllGenres(),
      movieRepo.getAllYears(),
    ]);
    genreSelect.innerHTML = renderer.renderGenreOptions(genres);
    yearSelect.innerHTML  = renderer.renderYearOptions(years);
  }

  function render() {
    let movies = [...state.allMovies];

    if (state.showFavoritesOnly) {
      const favIds = favoriteService.getAll();
      movies = movies.filter((m) => favIds.includes(m.id));
    }

    const filtered = filterService.apply(movies, state);

    if (resultsCount) {
      resultsCount.textContent =
        filtered.length === 1
          ? "1 película encontrada"
          : `${filtered.length} películas encontradas`;
    }

    movieGrid.innerHTML = filtered.length === 0
      ? renderer.renderEmpty()
      : filtered.map((m) => renderer.renderMovieCard(m, favoriteService.isFavorite(m.id))).join("");
  }

  function bindEvents() {
    searchInput.addEventListener("input", debounce((e) => {
      state.query = e.target.value;
      render();
    }, 300));

    genreSelect.addEventListener("change", (e) => { state.genre = e.target.value; render(); });
    yearSelect.addEventListener("change",  (e) => { state.year  = e.target.value; render(); });
    sortSelect.addEventListener("change",  (e) => { state.sort  = e.target.value; render(); });

    if (favToggleBtn) {
      favToggleBtn.addEventListener("click", () => {
        state.showFavoritesOnly = !state.showFavoritesOnly;
        favToggleBtn.classList.toggle("active", state.showFavoritesOnly);
        favToggleBtn.querySelector("span").textContent = state.showFavoritesOnly ? "Todos" : "Favoritos";
        render();
      });
    }

    movieGrid.addEventListener("click", (e) => {
      const favBtn = e.target.closest(".fav-btn");
      if (!favBtn) return;
      e.preventDefault();
      const id       = favBtn.dataset.movieId;
      const isNowFav = favoriteService.toggle(id);
      favBtn.querySelector("i").className = isNowFav ? "bi bi-heart-fill text-danger" : "bi bi-heart";
      favBtn.title = isNowFav ? "Quitar de favoritos" : "Agregar a favoritos";
      if (state.showFavoritesOnly) render();
      showToast(isNowFav ? "Agregada a favoritos" : "Quitada de favoritos");
    });

    const clearBtn = document.getElementById("clear-filters-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.query = "";
        state.genre = "";
        state.year  = "";
        state.sort  = "stars-desc";
        state.showFavoritesOnly = false;
        searchInput.value = "";
        genreSelect.value = "";
        yearSelect.value  = "";
        sortSelect.value  = "stars-desc";
        if (favToggleBtn) {
          favToggleBtn.classList.remove("active");
          favToggleBtn.querySelector("span").textContent = "Favoritos";
        }
        render();
      });
    }
  }

  function debounce(fn, delay) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  function showToast(message) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const id = "toast-" + Date.now();
    container.insertAdjacentHTML(
      "beforeend",
      `<div id="${id}" class="toast align-items-center text-bg-dark border-0" role="alert">
         <div class="d-flex">
           <div class="toast-body"><i class="bi bi-heart-fill text-danger me-2"></i>${message}</div>
           <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
         </div>
       </div>`
    );
    const toastEl = document.getElementById(id);
    const toast   = new bootstrap.Toast(toastEl, { delay: 2000 });
    toast.show();
    toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
  }

  document.addEventListener("DOMContentLoaded", init);
})();
