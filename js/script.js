// Loader functionality
const loader = document.getElementById("loader");

function showLoader() {
  loader.style.display = "block";
}

function hideLoader() {
  loader.style.display = "none";
}

// Fetch recipes from TheMealDB API

const RECIPE_API_URL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

async function getRecipesFromAPI(url) {
  showLoader();
  try {
    const response = await fetch(url);
    const data = await response.json();
    hideLoader();
    return data.meals;
  } catch (error) {
    console.log("Error: ", error.message);
  }
}

// Display recipes on page load
const displayRecipesDiv = document.getElementById("results-area");

getRecipesFromAPI(RECIPE_API_URL).then((meals) => {
  displayRecipesDiv.textContent = "";
  const recipeDives = meals.map((meal) => {
    return `<div class="recipe-card">
        <img class="recipe-image" src="${meal.strMealThumb}" alt="Image of ${
      meal.strMeal
    }"/>
        <div class="recipe-info">
            <h2 class="card-recipe-title"><span id="meal-id">${
              meal.idMeal
            }</span> ${meal.strMeal}</h2>
            <p class="card-recipe-description">${meal.strInstructions.slice(
              0,
              100
            )}...</p>
            <button class="view-details-btn">View Details</button>
        </div>
    </div>`;
  });

  displayRecipesDiv.innerHTML = recipeDives.join("");
});

// Search functionality elements
const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("search-button");

// User search input text
let queryText = "";

searchInput.addEventListener("input", (event) => {
  queryText = event.target.value.toLowerCase();
});

// Event listener for search button
searchButton.addEventListener("click", () => {
  //console.log("Search query: ", queryText);
  const SEARCH_RECIPE_API_URL = `https://www.themealdb.com/api/json/v1/1/search.php?s=${queryText}`;

  getRecipesFromAPI(SEARCH_RECIPE_API_URL).then((meals) => {
    displayRecipesDiv.textContent = "";
    if (meals) {
      const recipeDives = meals.map((meal) => {
        return `<div class="recipe-card">
            <img class="recipe-image" src="${
              meal.strMealThumb
            }" alt="Image of ${meal.strMeal}"/>
            <div class="recipe-info">
                <h2 class="card-recipe-title"><span id="meal-id">${
                  meal.idMeal
                }</span> ${meal.strMeal}</h2>
                <p class="card-recipe-description">${meal.strInstructions.slice(
                  0,
                  100
                )}...</p>
                <button class="view-details-btn">View Details</button>
            </div>
        </div>`;
      });

      displayRecipesDiv.innerHTML = recipeDives.join("");
    } else {
      displayRecipesDiv.innerHTML = `<p class="no-results">No recipes found for ${queryText}. Please try again with another search term.</p>`;
    }
  });

  queryText = "";
  searchInput.value = "";
});

// Modal functionality
const modalBox = document.getElementById("recipe-modal");
function handleModal(mealId) {
  const modalImage = document.getElementById("recipe-modal-image");
  const modalTitle = document.getElementById("recipe-modal-title");
  const modalArea = document.getElementById("recipe-modal-area");
  const modalCategory = document.getElementById("recipe-modal-category");
  const modalIngredients = document.getElementById(
    "recipe-modal-ingredients-list"
  );
  const modalInstructions = document.getElementById(
    "recipe-modal-instructions"
  );

  // Fetch the specific meal details
  const singleRecipeResult = getRecipesFromAPI(
    `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`
  );
  singleRecipeResult.then((meals) => {
    const meal = meals[0];
    //console.log("Meal details: ", meal);
    modalImage.src = meal.strMealThumb;
    modalTitle.textContent = `Name: ${meal.strMeal}`;
    modalArea.textContent = `Area: ${meal.strArea}`;
    modalCategory.textContent = `Category: ${meal.strCategory}`;

    // Ingredients list
    const ingredients = Object.keys(meal)
      .filter((key) => {
        return key.includes("strIngredient") || key.includes("strMeasure");
      })
      .map((key) => {
        return meal[key] !== " " && meal[key] !== "" && meal[key] !== null
          ? { key: key, value: meal[key] }
          : null;
      })
      .filter((item) => item !== null);
    //console.log(ingredients);

    const { ingredientsList, measuresList } = ingredients.reduce(
      (acc, item) => {
        if (item.key.includes("strIngredient")) {
          const index = item.key.replace("strIngredient", "");
          acc.ingredientsList[index] = item.value;
        } else if (item.key.includes("strMeasure")) {
          const index = item.key.replace("strMeasure", "");
          acc.measuresList[index] = item.value;
        }
        return acc;
      },
      {
        ingredientsList: {},
        measuresList: {},
      }
    );

    //console.log(ingredientsList, measuresList);

    // Clear previous list
    modalIngredients.innerHTML = Object.keys(ingredientsList)
      .map((index) => {
        return `<li>${index}) ${ingredientsList[index]} ------ ${measuresList[index]}</li>`;
      })
      .join("");

    modalInstructions.textContent = meal.strInstructions;
  });

  modalBox.showModal();
}

// Event delegation for dynamically created buttons

displayRecipesDiv.addEventListener("click", (event) => {
  const viewDetailsBtn = event.target.closest(".view-details-btn");
  if (viewDetailsBtn) {
    const recipeId =
      viewDetailsBtn.parentElement.querySelector("#meal-id").textContent;
    handleModal(recipeId);

    // Close modal button functionality
    const modalCloseButton = document.getElementById("modal-close-button");
    modalCloseButton.onclick = () => {
      modalBox.close();
    };

    // Close modal when clicking outside of it
    window.onclick = (event) => {
      if (event.target === modalBox) {
        modalBox.close();
      }
    };
  }
});

// Scroll to Top Button functionality
const scrollToTopBtn = document.getElementById("scroll-to-top-btn");

window.addEventListener("scroll", () => {
  if (window.scrollY > 300) {
    scrollToTopBtn.style.display = "block";
  } else {
    scrollToTopBtn.style.display = "none";
  }
});

scrollToTopBtn.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
});
