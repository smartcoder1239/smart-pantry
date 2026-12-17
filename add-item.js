// =====================================
// SMART PANTRY - ADD FOOD ITEM
// =====================================

const form = document.getElementById("foodForm");

const foodName = document.getElementById("foodName");
const category = document.getElementById("category");
const quantity = document.getElementById("quantity");

const purchaseDate = document.getElementById("purchaseDate");
const expiryDate = document.getElementById("expiryDate");

const draftKey = "smartPantryFoodDraft";


// =====================================
// BUG 1: AUTOMATICALLY SAVE DRAFT
// =====================================

function saveDraft() {

    const draft = {

        name: foodName.value,

        category: category.value,

        quantity: quantity.value,

        purchaseDate: purchaseDate.value,

        expiryDate: expiryDate.value

    };

    try {

        sessionStorage.setItem(
            draftKey,
            JSON.stringify(draft)
        );

    } catch (error) {

        console.warn("Could not save form draft.", error);

    }

}


// =====================================
// RESTORE UNSAVED DETAILS
// =====================================

function restoreDraft() {

    let savedDraft;

    try {

        savedDraft = JSON.parse(
            sessionStorage.getItem(draftKey)
        );

    } catch (error) {

        return;

    }

    if (!savedDraft) {
        return;
    }

    foodName.value = savedDraft.name || "";

    category.value = savedDraft.category || "";

    quantity.value = savedDraft.quantity || "";

    purchaseDate.value =
        savedDraft.purchaseDate || "";

    expiryDate.value =
        savedDraft.expiryDate || "";

}


// Restore details when page opens

restoreDraft();


// Save details while user types

form.addEventListener("input", saveDraft);

form.addEventListener("change", saveDraft);


// =====================================
// BUG 2: DATE VALIDATION
// =====================================

function isValidDate(dateString) {

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return false;
    }

    if (
        dateString < "2000-01-01" ||
        dateString > "2100-12-31"
    ) {
        return false;
    }

    const date = new Date(dateString + "T00:00:00");

    if (isNaN(date.getTime())) {
        return false;
    }

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    const formattedDate =
        `${year}-${month}-${day}`;

    return formattedDate === dateString;

}


// =====================================
// SUBMIT FOOD ITEM
// =====================================

form.addEventListener("submit", function(event) {

    event.preventDefault();


    // Collect form details

    const foodItem = {

        name: foodName.value.trim(),

        category: category.value,

        quantity: quantity.value.trim(),

        purchaseDate: purchaseDate.value,

        expiryDate: expiryDate.value

    };


    // =====================================
    // VALIDATE EMPTY FIELDS
    // =====================================

    if (
        !foodItem.name ||
        !foodItem.category ||
        !foodItem.quantity ||
        !foodItem.purchaseDate ||
        !foodItem.expiryDate
    ) {

        alert("Please fill in all fields correctly.");

        return;

    }


    // =====================================
    // VALIDATE DATES
    // =====================================

    if (
        !isValidDate(foodItem.purchaseDate) ||
        !isValidDate(foodItem.expiryDate)
    ) {

        alert(
            "Please enter valid dates between 2000 and 2100."
        );

        return;

    }


    if (
        foodItem.expiryDate <= foodItem.purchaseDate
    ) {

        alert(
            "Expiry Date must be after Purchase Date."
        );

        return;

    }


    // =====================================
    // LOAD EXISTING PANTRY ITEMS
    // =====================================

    let pantryItems;

    try {

        pantryItems = JSON.parse(
            localStorage.getItem("pantryItems")
        ) || [];

        if (!Array.isArray(pantryItems)) {
            pantryItems = [];
        }

    } catch (error) {

        alert("Unable to read saved pantry data.");

        return;

    }


    // =====================================
    // BUG 3: DUPLICATE ITEM DETECTION
    // =====================================

    const duplicate = pantryItems.some(item => {

        const sameName =
            String(item.name || "")
                .trim()
                .toLowerCase() ===
            foodItem.name.toLowerCase();

        const samePurchaseDate =
            item.purchaseDate ===
            foodItem.purchaseDate;

        const sameExpiryDate =
            item.expiryDate ===
            foodItem.expiryDate;

        return (
            sameName &&
            samePurchaseDate &&
            sameExpiryDate
        );

    });


    // Ask user before adding identical item

    if (duplicate) {

        const addAgain = confirm(

            `"${foodItem.name}" already exists ` +
            `with the same purchase and expiry dates.\n\n` +
            `Do you want to add it again?`

        );

        if (!addAgain) {

            return;

        }

    }


    // =====================================
    // SAVE NEW FOOD ITEM
    // =====================================

    pantryItems.push(foodItem);

    try {

        localStorage.setItem(
            "pantryItems",
            JSON.stringify(pantryItems)
        );

    } catch (error) {

        alert(
            "Unable to save the food item. Please try again."
        );

        return;

    }


    // =====================================
    // CLEAR FORM AFTER SUCCESS
    // =====================================

    sessionStorage.removeItem(draftKey);

    form.reset();

    alert("✅ Food Item Added Successfully!");

});