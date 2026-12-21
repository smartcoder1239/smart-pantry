let pantryItems =
JSON.parse(localStorage.getItem("pantryItems")) || [];

let totalItems = pantryItems.length;

let expiringSoon = 0;
let expiredItems = 0;
let safeItems = 0;

const today = new Date();

pantryItems.forEach(item => {

    const expiry = new Date(item.expiryDate);

    const difference =
    Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

    if(difference < 0){

        expiredItems++;

    }
    else if(difference <= 3){

        expiringSoon++;

    }
    else{

        safeItems++;

    }

});

document.getElementById("totalItems").textContent =
totalItems;

document.getElementById("expiringSoon").textContent =
expiringSoon;

document.getElementById("expiredItems").textContent =
expiredItems;

document.getElementById("safeItems").textContent =
safeItems;

const foodAlert =
document.getElementById("foodAlert");

let alertMessage = "";

pantryItems.forEach(item => {

    const expiry = new Date(item.expiryDate);

    const difference =
    Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

    if(difference < 0){

        alertMessage += `❌ ${item.name} has expired.<br>`;

    }
    else if(difference <= 3){

        alertMessage += `⚠ ${item.name} expires in ${difference} day(s).<br>`;

    }

});

if(alertMessage === ""){

    foodAlert.innerHTML =
    "✅ No food items nearing expiry.";

}
else{

    foodAlert.innerHTML =
    alertMessage;

}