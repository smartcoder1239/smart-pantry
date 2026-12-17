// =====================================
// SMART PANTRY INVENTORY MANAGEMENT
// =====================================

// Load saved food items

let pantryItems = JSON.parse(
    localStorage.getItem("pantryItems")
) || [];

const inventoryTable =
    document.getElementById("inventoryTable");

const editModal =
    document.getElementById("editModal");

const editForm =
    document.getElementById("editFoodForm");

let editingIndex = null;
// =====================================
// SEARCH AND FILTER ELEMENTS
// =====================================

const searchFood =
    document.getElementById("searchFood");

const statusFilter =
    document.getElementById("statusFilter");

const categoryFilter =
    document.getElementById("categoryFilter");

const resetFilters =
    document.getElementById("resetFilters");

const filterResults =
    document.getElementById("filterResults");


// =====================================
// POPULATE CATEGORY FILTER
// =====================================

function populateCategoryFilter() {

    const selectedCategory = categoryFilter.value;

    const categories = [
        ...new Set(
            pantryItems
                .map(item => String(item.category || "").trim())
                .filter(Boolean)
        )
    ].sort();

    categoryFilter.innerHTML =
        '<option value="all">All Categories</option>';

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);

    });

    // Keep the current filter if it still exists

    const categoryExists = categories.includes(selectedCategory);

    categoryFilter.value =
        categoryExists ? selectedCategory : "all";

}


// =====================================
// GET TODAY'S DATE
// =====================================

function getToday() {

    const date = new Date();

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// =====================================
// CHECK EXPIRY STATUS
// =====================================

function getStatus(expiryDate) {

    if (!expiryDate) {
        return {
            text: "Unknown",
            className: ""
        };
    }

    const today = getToday();

    const expiry = new Date(
        expiryDate + "T00:00:00"
    );

    const current = new Date(
        today + "T00:00:00"
    );

    const difference = Math.round(
        (expiry - current) / 86400000
    );

    if (!Number.isFinite(difference)) {
        return {
            text: "Invalid Date",
            className: ""
        };
    }

    if (difference < 0) {

        return {
            text: "Expired",
            className: "expired"
        };

    }

    if (difference <= 3) {

        return {
            text: "Expiring Soon",
            className: "expiring"
        };

    }

    return {
        text: "Safe",
        className: "safe"
    };

}


// =====================================
// DISPLAY INVENTORY
// =====================================

function displayInventory() {

    inventoryTable.innerHTML = "";
    // =====================================
// APPLY SEARCH AND FILTERS
// =====================================

populateCategoryFilter();

const searchText =
    searchFood.value.trim().toLowerCase();

const selectedStatus =
    statusFilter.value;

const selectedCategory =
    categoryFilter.value;


// Filter items without changing original data

const filteredItems = pantryItems
    .map((item, index) => ({
        item,
        index
    }))
    .filter(({ item }) => {

        const foodName =
            String(item.name || "").toLowerCase();

        const matchesSearch =
            foodName.includes(searchText);

        const foodStatus =
            getStatus(item.expiryDate).text;

        const matchesStatus =
            selectedStatus === "all" ||
            foodStatus === selectedStatus;

        const matchesCategory =
            selectedCategory === "all" ||
            item.category === selectedCategory;

        return (
            matchesSearch &&
            matchesStatus &&
            matchesCategory
        );

    });


// Update results counter

filterResults.textContent =
    `Showing ${filteredItems.length} of ${pantryItems.length} food items`;


    if (filteredItems.length === 0) {


        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;

        cell.textContent = pantryItems.length === 0
    ? "No food items found. Add some groceries to get started!"
    : "No matching food items found. Try changing your filters.";


        row.appendChild(cell);
        inventoryTable.appendChild(row);

        return;
    }

    filteredItems.forEach(({ item, index }) => {


        const status = getStatus(item.expiryDate);

        const row = document.createElement("tr");

        function addCell(value, className = "") {

            const cell = document.createElement("td");

            cell.textContent = value ?? "";

            if (className) {
                cell.className = className;
            }

            row.appendChild(cell);

            return cell;
        }

        addCell(item.name);
        addCell(item.category);
        addCell(item.quantity);
        addCell(item.expiryDate);
        addCell(status.text, status.className);

        const actions = document.createElement("td");

        actions.className = "inventory-actions";

        // Edit Button

        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.className = "edit-btn";
        editButton.textContent = "✏️ Edit";

        editButton.addEventListener("click", () => {
            editItem(index);
        });

        // Delete Button

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "🗑 Delete";

        deleteButton.addEventListener("click", () => {
            deleteItem(index);
        });

        actions.append(editButton, deleteButton);

        row.appendChild(actions);

        inventoryTable.appendChild(row);

    });

}


// =====================================
// EDIT FOOD ITEM
// =====================================

function editItem(index) {

    const item = pantryItems[index];

    if (!item) {
        return;
    }

    editingIndex = index;

    document.getElementById("editName").value =
        item.name || "";

    const categorySelect =
        document.getElementById("editCategory");

    // Handle any previously saved custom category

    const existingOption = Array.from(
        categorySelect.options
    ).find(option => option.value === item.category);

    if (!existingOption && item.category) {

        const option = new Option(
            item.category,
            item.category
        );

        categorySelect.add(option);
    }

    categorySelect.value = item.category || "Other";

    document.getElementById("editQuantity").value =
        item.quantity || "";

    document.getElementById("editPurchaseDate").value =
        item.purchaseDate || "";

    document.getElementById("editExpiryDate").value =
        item.expiryDate || "";

    editModal.showModal();

}


// =====================================
// SAVE CHANGES
// =====================================

editForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (editingIndex === null) {
        return;
    }

    const name =
        document.getElementById("editName").value.trim();

    const category =
        document.getElementById("editCategory").value;

    const quantity =
        document.getElementById("editQuantity").value.trim();

    const purchaseDate =
        document.getElementById("editPurchaseDate").value;

    const expiryDate =
        document.getElementById("editExpiryDate").value;


    // Validate empty fields

    if (!name || !category || !quantity) {

        alert("Please fill all fields correctly.");

        return;
    }


    // Validate date range

    const minimumDate = "2000-01-01";
    const maximumDate = "2100-12-31";

    if (
        !purchaseDate ||
        !expiryDate ||
        purchaseDate < minimumDate ||
        purchaseDate > maximumDate ||
        expiryDate < minimumDate ||
        expiryDate > maximumDate
    ) {

        alert("Please enter valid dates between 2000 and 2100.");

        return;
    }


    // Validate expiry date

    if (expiryDate <= purchaseDate) {

        alert(
            "Expiry date must be after the purchase date."
        );

        return;
    }

    // =====================================
// CHECK DUPLICATE WHILE EDITING
// =====================================

const duplicate = pantryItems.some(
    (item, index) => {

        if (index === editingIndex) {
            return false;
        }

        const sameName =
            String(item.name || "")
                .trim()
                .toLowerCase() ===
            name.toLowerCase();

        const samePurchaseDate =
            item.purchaseDate === purchaseDate;

        const sameExpiryDate =
            item.expiryDate === expiryDate;

        return (
            sameName &&
            samePurchaseDate &&
            sameExpiryDate
        );

    }
);


if (duplicate) {

    const confirmDuplicate = confirm(
        `"${name}" already exists with the same dates.\n\n` +
        "Do you want to save these changes anyway?"
    );

    if (!confirmDuplicate) {
        return;
    }

}

    // Update the existing item

    pantryItems[editingIndex] = {

        ...pantryItems[editingIndex],

        name: name,

        category: category,

        quantity: quantity,

        purchaseDate: purchaseDate,

        expiryDate: expiryDate

    };


    // Save to Local Storage

    localStorage.setItem(
        "pantryItems",
        JSON.stringify(pantryItems)
    );


    // Close popup

    editModal.close();

    editingIndex = null;


    // Refresh inventory

    displayInventory();

    alert("✅ Food item updated successfully!");

});


// =====================================
// CANCEL EDIT
// =====================================

document.getElementById("cancelEdit")
    .addEventListener("click", function() {

        editModal.close();

    });

editModal.addEventListener("close", function() {

    editingIndex = null;

});


// =====================================
// DELETE FOOD ITEM
// =====================================

function deleteItem(index) {

    const item = pantryItems[index];

    if (!item) {
        return;
    }

    const confirmation = confirm(
        `Are you sure you want to delete "${item.name}"?`
    );

    if (!confirmation) {
        return;
    }

    pantryItems.splice(index, 1);

    localStorage.setItem(
        "pantryItems",
        JSON.stringify(pantryItems)
    );

    displayInventory();

}


// =====================================
// INITIAL DISPLAY
// =====================================

// =====================================
// LIVE SEARCH
// =====================================

searchFood.addEventListener("input", function() {

    displayInventory();

});


// =====================================
// STATUS FILTER
// =====================================

statusFilter.addEventListener("change", function() {

    displayInventory();

});


// =====================================
// CATEGORY FILTER
// =====================================

categoryFilter.addEventListener("change", function() {

    displayInventory();

});


// =====================================
// RESET ALL FILTERS
// =====================================

resetFilters.addEventListener("click", function() {

    searchFood.value = "";

    statusFilter.value = "all";

    categoryFilter.value = "all";

    displayInventory();

});

displayInventory();