// ============================================
// SMART PANTRY - RECIPE SYSTEM 3.0
// ============================================

// Load pantry data

let pantryItems = [];

try {
    const saved = JSON.parse(
        localStorage.getItem("pantryItems")
    );

    pantryItems = Array.isArray(saved) ? saved : [];

} catch (error) {
    console.error("Could not load pantry data", error);
}


// ============================================
// ELEMENTS
// ============================================

const readyContainer =
    document.getElementById("readyRecipes");

const almostContainer =
    document.getElementById("almostRecipes");

const priorityContainer =
    document.getElementById("priorityList");


// ============================================
// DATE HELPERS
// ============================================

function getTodayString() {

    const d = new Date();

    const year = d.getFullYear();

    const month = String(
        d.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        d.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function dateToUTC(value) {

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return NaN;
    }

    const [year, month, day] =
        value.split("-").map(Number);

    const result = Date.UTC(year, month - 1, day);

    const check = new Date(result);

    if (
        check.getUTCFullYear() !== year ||
        check.getUTCMonth() !== month - 1 ||
        check.getUTCDate() !== day
    ) {
        return NaN;
    }

    return result;
}


function daysToExpiry(dateString) {

    const expiry = dateToUTC(dateString);

    const today = dateToUTC(getTodayString());

    if (!Number.isFinite(expiry)) {
        return NaN;
    }

    return Math.round(
        (expiry - today) / 86400000
    );
}


// ============================================
// INGREDIENT NORMALIZATION
// ============================================

function normalizeIngredient(name) {

    let text = String(name || "")
        .toLowerCase()
        .trim()
        .replace(/\s+/g, " ");

    const aliases = {

        "eggs": "egg",

        "dahi": "yogurt",
        "curd": "yogurt",
        "yoghurt": "yogurt",

        "milk packet": "milk",
        "whole milk": "milk",

        "vanilla ice cream": "ice cream",
        "chocolate ice cream": "ice cream",
        "strawberry ice cream": "ice cream",
        "icecream": "ice cream",

        "bananas": "banana",
        "apples": "apple",
        "mangoes": "mango",

        "potatoes": "potato",
        "aloo": "potato",

        "tomatoes": "tomato",
        "onions": "onion",

        "carrots": "carrot",

        "capsicum": "bell pepper",
        "bell peppers": "bell pepper",

        "paneer cubes": "paneer",
        "cottage cheese": "paneer",

        "cheese slices": "cheese",

        "leftover rice": "rice",
        "cooked rice": "rice",

        "palak": "spinach",
        "spinach leaves": "spinach",

        "rotis": "roti",
        "chapati": "roti",
        "chapatis": "roti",

        "green peas": "peas",
        "matar": "peas",

        "cucumbers": "cucumber"

    };

    return aliases[text] || text;
}


// ============================================
// VALID PANTRY ITEMS
// ============================================

const validItems = pantryItems
    .map((item, index) => {

        const days = daysToExpiry(
            String(item.expiryDate || "")
        );

        return {

            ...item,

            originalIndex: index,

            normalizedName:
                normalizeIngredient(item.name),

            daysRemaining: days

        };

    })
    .filter(item => {

        return (
            item.normalizedName &&
            Number.isFinite(item.daysRemaining) &&
            item.daysRemaining >= 0
        );

    });


// ============================================
// MULTIPLE BATCH MANAGEMENT
// ============================================

// Group items by ingredient name.
// Each ingredient can have multiple purchases.

const ingredientBatches = new Map();

validItems.forEach(item => {

    const name = item.normalizedName;

    if (!ingredientBatches.has(name)) {

        ingredientBatches.set(name, []);

    }

    ingredientBatches.get(name).push(item);

});


// Sort each ingredient's batches by expiry

ingredientBatches.forEach(batches => {

    batches.sort(
        (a, b) =>
            a.daysRemaining - b.daysRemaining
    );

});


// Check ingredient availability

function hasIngredient(name) {

    return ingredientBatches.has(name);

}


// Get the earliest-expiring available batch

function getPriorityBatch(name) {

    const batches = ingredientBatches.get(name);

    return batches ? batches[0] : null;

}


// ============================================
// RECIPE DATABASE
// ============================================

// These are simplified practical recipes.
// Optional oil, salt and spices are not
// included in main ingredient matching.

const recipeDatabase = [

    {
        name: "Banana Milkshake",
        emoji: "🍌",
        ingredients: ["banana", "milk"],
        steps: "Peel and slice the banana. Add chilled milk and blend until smooth."
    },

    {
        name: "Ice Cream Milkshake",
        emoji: "🥤",
        ingredients: ["ice cream", "milk"],
        steps: "Blend ice cream with chilled milk until creamy. Serve immediately."
    },

    {
        name: "Mango Milkshake",
        emoji: "🥭",
        ingredients: ["mango", "milk"],
        steps: "Peel and chop the mango. Blend it with chilled milk."
    },

    {
        name: "Banana Sundae",
        emoji: "🍨",
        ingredients: ["banana", "ice cream"],
        steps: "Slice the banana and serve with a scoop of ice cream."
    },

    {
        name: "Enjoy Your Ice Cream",
        emoji: "🍦",
        ingredients: ["ice cream"],
        steps: "If stored correctly and still safe, enjoy a serving of ice cream before its recorded expiry date."
    },

    {
        name: "Banana Snack",
        emoji: "🍌",
        ingredients: ["banana"],
        steps: "Peel and enjoy your banana, provided it is still fresh and safe."
    },

    {
        name: "Apple Snack",
        emoji: "🍎",
        ingredients: ["apple"],
        steps: "Wash the apple thoroughly and enjoy it fresh."
    },

    {
        name: "French Toast",
        emoji: "🍞",
        ingredients: ["bread", "egg", "milk"],
        steps: "Beat egg and milk together. Dip the bread and cook both sides until the egg mixture is completely cooked."
    },

    {
        name: "Egg Sandwich",
        emoji: "🥪",
        ingredients: ["bread", "egg"],
        steps: "Cook the egg thoroughly and place it between bread slices."
    },

    {
        name: "Cheese Sandwich",
        emoji: "🧀",
        ingredients: ["bread", "cheese"],
        steps: "Place cheese between bread slices and toast until golden."
    },

    {
        name: "Bread Omelette",
        emoji: "🍳",
        ingredients: ["bread", "egg", "onion"],
        steps: "Mix chopped onion with beaten egg. Cook thoroughly and serve with bread."
    },

    {
        name: "Bread Upma",
        emoji: "🍞",
        ingredients: ["bread", "onion", "tomato"],
        steps: "Cook chopped onions and tomatoes with seasoning. Add bread pieces and toss until heated."
    },

    {
        name: "Aloo Sandwich",
        emoji: "🥪",
        ingredients: ["potato", "bread"],
        steps: "Boil potatoes until soft, mash with seasoning, place between bread slices and toast."
    },

    {
        name: "Vegetable Sandwich",
        emoji: "🥗",
        ingredients: ["bread", "tomato", "cucumber"],
        steps: "Wash and slice the vegetables. Arrange them between fresh bread slices."
    },

    {
        name: "Egg Fried Rice",
        emoji: "🍚",
        ingredients: ["rice", "egg"],
        steps: "Cook the egg thoroughly, add safely stored cooked rice and heat everything thoroughly."
    },

    {
        name: "Tomato Rice",
        emoji: "🍅",
        ingredients: ["rice", "tomato", "onion"],
        steps: "Cook chopped tomatoes and onions with spices, then combine with freshly cooked rice."
    },

    {
        name: "Vegetable Pulao",
        emoji: "🍛",
        ingredients: ["rice", "carrot", "peas"],
        steps: "Wash the rice and vegetables. Cook them together with water and spices until done."
    },

    {
        name: "Curd Rice",
        emoji: "🥣",
        ingredients: ["rice", "yogurt"],
        steps: "Cool freshly cooked rice safely, mix with chilled curd and season. Serve promptly."
    },

    {
        name: "Potato Curry",
        emoji: "🥔",
        ingredients: ["potato", "onion", "tomato"],
        steps: "Cook onion and tomato with spices. Add potatoes and simmer until tender."
    },

    {
        name: "Mashed Potatoes",
        emoji: "🥔",
        ingredients: ["potato", "milk"],
        steps: "Boil potatoes until tender and mash with a little warm milk."
    },

    {
        name: "Cheesy Potatoes",
        emoji: "🧀",
        ingredients: ["potato", "cheese"],
        steps: "Boil or bake potatoes until tender, add cheese and heat until melted."
    },

    {
        name: "Paneer Bhurji",
        emoji: "🍛",
        ingredients: ["paneer", "onion", "tomato"],
        steps: "Cook chopped onions and tomatoes with spices. Add crumbled paneer and cook until heated through."
    },

    {
        name: "Palak Paneer",
        emoji: "🥬",
        ingredients: ["spinach", "paneer"],
        steps: "Wash and cook spinach. Blend it into a puree, add paneer and simmer with seasoning."
    },

    {
        name: "Paneer Sandwich",
        emoji: "🥪",
        ingredients: ["paneer", "bread"],
        steps: "Cook crumbled paneer with seasoning, place between bread slices and toast."
    },

    {
        name: "Banana Smoothie",
        emoji: "🥤",
        ingredients: ["banana", "yogurt"],
        steps: "Blend banana with chilled curd or yogurt until smooth."
    },

    {
        name: "Mango Yogurt Bowl",
        emoji: "🥭",
        ingredients: ["mango", "yogurt"],
        steps: "Chop fresh mango and combine it with chilled yogurt."
    },

    {
        name: "Fruit Salad",
        emoji: "🍎",
        ingredients: ["apple", "banana"],
        steps: "Wash and chop apples, peel and slice bananas, then combine in a bowl."
    },

    {
        name: "Cucumber Raita",
        emoji: "🥒",
        ingredients: ["cucumber", "yogurt"],
        steps: "Wash and grate the cucumber. Mix it with fresh chilled curd and seasoning."
    },

    {
        name: "Tomato Onion Salad",
        emoji: "🥗",
        ingredients: ["tomato", "onion"],
        steps: "Wash and chop tomatoes and onions. Combine with your preferred seasoning."
    },

    {
        name: "Spinach Omelette",
        emoji: "🍳",
        ingredients: ["spinach", "egg"],
        steps: "Wash and chop spinach. Mix with beaten egg and cook thoroughly."
    },

    {
        name: "Egg Bhurji",
        emoji: "🍳",
        ingredients: ["egg", "onion", "tomato"],
        steps: "Cook chopped onions and tomatoes. Add beaten eggs and stir until fully cooked."
    },

    {
        name: "Boiled Eggs",
        emoji: "🥚",
        ingredients: ["egg"],
        steps: "Boil eggs until the whites and yolks are firm. Cool, peel and serve."
    },

    {
        name: "Carrot Salad",
        emoji: "🥕",
        ingredients: ["carrot"],
        steps: "Wash, peel and grate carrots. Serve with your preferred dressing."
    },

    {
        name: "Paneer Roti Roll",
        emoji: "🌯",
        ingredients: ["roti", "paneer", "onion"],
        steps: "Cook paneer and onions with seasoning. Place inside a roti and roll."
    },

    {
        name: "Cheese Roti Roll",
        emoji: "🌯",
        ingredients: ["roti", "cheese"],
        steps: "Place cheese inside a roti and heat until the cheese melts."
    },

    {
        name: "Potato Roti Roll",
        emoji: "🌯",
        ingredients: ["roti", "potato"],
        steps: "Boil and mash potatoes with seasoning. Place inside a roti and roll."
    }

];


// ============================================
// RECIPE MATCHING
// ============================================

const readyRecipes = [];

const almostRecipes = [];


recipeDatabase.forEach(recipe => {

    const available = recipe.ingredients.filter(
        ingredient => hasIngredient(ingredient)
    );

    const missing = recipe.ingredients.filter(
        ingredient => !hasIngredient(ingredient)
    );


    // Don't suggest recipes with no matches

    if (available.length === 0) {
        return;
    }


    // Calculate expiry priority using
    // earliest-expiring available batches

    const matchingBatches = available
        .map(getPriorityBatch)
        .filter(Boolean);

    const minimumDays = Math.min(
        ...matchingBatches.map(
            batch => batch.daysRemaining
        )
    );


    const recommendation = {

        ...recipe,

        available,

        missing,

        daysRemaining: minimumDays,

        priority: minimumDays <= 3
            ? "high"
            : "normal",

        matchingBatches

    };


    // All ingredients available

    if (missing.length === 0) {

        readyRecipes.push(recommendation);

    }

    // Exactly one main ingredient missing

    else if (missing.length === 1) {

        almostRecipes.push(recommendation);

    }

});


// ============================================
// SORT BY EXPIRY PRIORITY
// ============================================

function sortByExpiry(a, b) {

    return a.daysRemaining - b.daysRemaining;

}


readyRecipes.sort(sortByExpiry);

almostRecipes.sort(sortByExpiry);


// ============================================
// RECIPE STATISTICS
// ============================================

const expiringItems = validItems.filter(
    item => item.daysRemaining <= 3
);

document.getElementById(
    "availableCount"
).textContent = ingredientBatches.size;

document.getElementById(
    "readyCount"
).textContent = readyRecipes.length;

document.getElementById(
    "expiringCount"
).textContent = expiringItems.length;


// ============================================
// DISPLAY PRIORITY INGREDIENTS
// ============================================

if (expiringItems.length === 0) {

    const message = document.createElement("p");

    message.textContent =
        "✅ No available ingredients are currently nearing their recorded expiry dates.";

    priorityContainer.appendChild(message);

} else {

    expiringItems
        .sort(
            (a, b) =>
                a.daysRemaining - b.daysRemaining
        )
        .forEach(item => {

            const card = document.createElement("div");

            card.className = "recipe-v3-priority-item";

            const name = document.createElement("strong");

            name.textContent = item.name;

            const info = document.createElement("span");

            const expiryText =
                item.daysRemaining === 0
                    ? "Expires today"
                    : `Expires in ${item.daysRemaining} day(s)`;

            info.textContent =
                `${item.quantity || ""} • ${expiryText}`;

            card.append(name, info);

            priorityContainer.appendChild(card);

        });

}


// ============================================
// QUANTITY ADVICE
// ============================================

function getQuantityAdvice(recipe) {

    if (!recipe.ingredients.includes("ice cream")) {
        return "";
    }

    const iceCream = recipe.matchingBatches.find(
        item => item.normalizedName === "ice cream"
    );

    if (!iceCream) {
        return "";
    }

    const quantity = String(
        iceCream.quantity || ""
    ).toLowerCase().trim();

    const match = quantity.match(
        /^(\d+(?:\.\d+)?)\s*(litres?|liters?|l|ml|millilitres?|milliliters?|kg|kilograms?|g|grams?)\b/
    );

    if (!match) {
        return "";
    }

    let amount = Number(match[1]);

    const unit = match[2];

    if (/^(l|litres?|liters?|kg|kilograms?)$/.test(unit)) {
        amount *= 1000;
    }

    if (amount >= 500) {

        return "💡 You have a relatively large quantity of ice cream. Consider preparing multiple servings or sharing it if it is still safe to consume.";

    }

    return "💡 Consider using a small serving of your available ice cream.";

}


// ============================================
// CREATE RECIPE CARD
// ============================================

function createRecipeCard(recipe, isReady) {

    const card = document.createElement("article");

    card.className = "recipe-v3-card";


    // Recipe title

    const title = document.createElement("h3");

    title.textContent =
        `${recipe.emoji} ${recipe.name}`;


    // Priority label

    const badge = document.createElement("span");

    badge.className =
        recipe.priority === "high"
            ? "recipe-v3-badge urgent"
            : "recipe-v3-badge normal";

    badge.textContent =
        recipe.priority === "high"
            ? "⏰ Use Soon"
            : "✅ Available";


    // Available ingredients

    const availableText = document.createElement("p");

    availableText.className = "recipe-v3-ingredients";

    availableText.textContent =
        "✅ Available: " +
        recipe.available.join(", ");


    // Missing ingredients

    const missingText = document.createElement("p");

    missingText.className = "recipe-v3-missing";

    missingText.textContent = isReady
        ? "All main ingredients available"
        : "🛒 Missing: " + recipe.missing.join(", ");


    // Recommendation reason

    const reason = document.createElement("p");

    reason.className = "recipe-v3-reason";

    if (recipe.priority === "high") {

        const batchNames = recipe.matchingBatches
            .filter(item => item.daysRemaining <= 3)
            .map(item => item.name);

        reason.textContent =
            "Recommended because " +
            [...new Set(batchNames)].join(", ") +
            " is nearing its recorded expiry date.";

    } else {

        reason.textContent = isReady
            ? "You have all the main ingredients for this recipe."
            : "You already have most of the main ingredients.";

    }


    // Preparation instructions

    const details = document.createElement("details");

    details.className = "recipe-v3-details";

    const summary = document.createElement("summary");

    summary.textContent = "View Preparation Steps";

    const instructions = document.createElement("p");

    instructions.textContent = recipe.steps;

    details.append(summary, instructions);


    // Add card content

    card.append(
        title,
        badge,
        availableText,
        missingText,
        reason
    );


    // Quantity-based suggestions

    const quantityAdvice = getQuantityAdvice(recipe);

    if (quantityAdvice) {

        const advice = document.createElement("p");

        advice.className = "recipe-v3-quantity";

        advice.textContent = quantityAdvice;

        card.appendChild(advice);

    }


    card.appendChild(details);

    return card;

}


// ============================================
// DISPLAY READY RECIPES
// ============================================

if (readyRecipes.length === 0) {

    const message = document.createElement("p");

    message.className = "recipe-v3-empty";

    message.textContent =
        "No ready-to-make recipes found. Add more non-expired ingredients.";

    readyContainer.appendChild(message);

} else {

    readyRecipes.forEach(recipe => {

        readyContainer.appendChild(
            createRecipeCard(recipe, true)
        );

    });

}


// ============================================
// DISPLAY ALMOST READY RECIPES
// ============================================

if (almostRecipes.length === 0) {

    const message = document.createElement("p");

    message.className = "recipe-v3-empty";

    message.textContent =
        "No nearly complete recipes found right now.";

    almostContainer.appendChild(message);

} else {

    almostRecipes.forEach(recipe => {

        almostContainer.appendChild(
            createRecipeCard(recipe, false)
        );

    });

}