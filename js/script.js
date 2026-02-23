//СЛОВАРЬ СИНОНИМОВ (RU = KZ база)
const ingredientMap = {
  "мясо": "ет",
  "говядина": "ет",
  "курица": "тауық",
  "курицу": "тауық",
  "куриное": "тауық",
  "лук": "пияз",
  "картошка": "картоп",
  "картофель": "картоп",
  "морковь": "сәбіз",
  "огурец": "қияр",
  "помидоры": "помидор",
  "яйцо": "жұмыртқа",
  "яйца": "жұмыртқа",
  "мука": "ұн",
  "рис": "күріш",
  "креветки": "асшаян",
  "креветка": "асшаян",
  "лапша": "кеспе",
  "сосиска": "шұжық",
  "сосиски": "шұжық",
  "хлеб": "нан",
  "творог": "ірімшік",
  "сырок": "ірімшік"
};

let selectedCategory = "";


//  ИНИЦИАЛИЗАЦИЯ


document.addEventListener("DOMContentLoaded", () => {

  initFilters();
  initAutocomplete();
  renderHistory();

});


//  ФИЛЬТРЫ


function initFilters() {
  const filterButtons = document.querySelectorAll(".filter-btn");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      filterButtons.forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");
      selectedCategory = button.dataset.category;
      searchRecipes();
    });
  });
}


// ПОИСК


function searchRecipes() {

  const container = document.getElementById("results");
  container.innerHTML = `<div class="loader">Поиск...</div>`;

  setTimeout(() => {

    const input = document
      .getElementById("ingredientsInput")
      .value
      .toLowerCase();

    saveToHistory(input);

    const userIngredients = input
      .split(",")
      .map(item => item.trim())
      .filter(item => item !== "")
      .map(item => ingredientMap[item] || item);

    const results = recipes
      .map(recipe => {

        if (selectedCategory && recipe.category !== selectedCategory) {
          return null;
        }

        let matchCount = 0;

        recipe.ingredients.forEach(ing => {
          if (userIngredients.includes(ing)) {
            matchCount++;
          }
        });

        return {
          ...recipe,
          matchCount
        };
      })
      .filter(recipe => recipe && recipe.matchCount > 0)
      .sort((a, b) => b.matchCount - a.matchCount);

    displayResults(results);

    document.getElementById("results").scrollIntoView({
      behavior: "smooth"
    });

  }, 400);
}

//  ВЫВОД


function displayResults(results) {

  const container = document.getElementById("results");
  container.innerHTML = "";

  if (results.length === 0) {
    container.innerHTML = `
      <div class="alert alert-warning text-center">
        Ничего не найдено 😕
      </div>
    `;
    return;
  }

  container.innerHTML += `
    <div class="results-count">
      Найдено ${results.length} рецептов
    </div>
  `;

  results.forEach(recipe => {

    const percent = Math.round(
      (recipe.matchCount / recipe.ingredients.length) * 100
    );

    container.innerHTML += `
      <div class="card mb-4">
        <div class="card-body">
          <h5>${recipe.name}</h5>
          <p>${recipe.description || ""}</p>
          <p><strong>Время:</strong> ${recipe.time}</p>
          <p style="color:#ff6b35;font-weight:600;">
            Совпадение: ${percent}%
          </p>
          <a href="recipe.html?id=${recipe.id}" 
             class="btn btn-dark mt-2">
             Подробнее
          </a>
        </div>
      </div>
    `;
  });
}


//  AUTOCOMPLETE


function initAutocomplete() {

  const input = document.getElementById("ingredientsInput");
  const list = document.getElementById("autocompleteList");

  const allIngredients = [...new Set(
    recipes.flatMap(r => r.ingredients)
  )];

  input.addEventListener("input", () => {

    const value = input.value.toLowerCase().trim();

    if (!value) {
      list.classList.add("d-none");
      return;
    }

    const suggestions = allIngredients.filter(ing =>
      ing.includes(value)
    ).slice(0, 5);

    if (suggestions.length === 0) {
      list.classList.add("d-none");
      return;
    }

    list.innerHTML = suggestions
      .map(item => `<div class="autocomplete-item">${item}</div>`)
      .join("");

    list.classList.remove("d-none");
  });

  list.addEventListener("click", (e) => {
    if (e.target.classList.contains("autocomplete-item")) {
      input.value = e.target.textContent;
      list.classList.add("d-none");
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-box")) {
      list.classList.add("d-none");
    }
  });
}


//  ИСТОРИЯ


function saveToHistory(query) {

  if (!query) return;

  let history = JSON.parse(localStorage.getItem("searchHistory")) || [];

  if (!history.includes(query)) {
    history.unshift(query);
    history = history.slice(0, 5);
    localStorage.setItem("searchHistory", JSON.stringify(history));
  }

  renderHistory();
}

function renderHistory() {

  const container = document.getElementById("searchHistory");
  const history = JSON.parse(localStorage.getItem("searchHistory")) || [];

  container.innerHTML = history
    .map(item => `<span class="history-item">${item}</span>`)
    .join("");

}

document.addEventListener("click", function(e) {
  if (e.target.classList.contains("history-item")) {
    document.getElementById("ingredientsInput").value = e.target.textContent;
    searchRecipes();
  }
});