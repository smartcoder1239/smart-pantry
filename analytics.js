const pantryItems =
JSON.parse(localStorage.getItem("pantryItems")) || [];

const today = new Date();

let safe = 0;
let expiring = 0;
let expired = 0;

let categoryData = {};

pantryItems.forEach(item => {

    categoryData[item.category] =
    (categoryData[item.category] || 0) + 1;

    const expiry =
    new Date(item.expiryDate);

    const diff =
    Math.ceil(
        (expiry - today) /
        (1000 * 60 * 60 * 24)
    );

    if(diff < 0){

        expired++;

    }
    else if(diff <= 3){

        expiring++;

    }
    else{

        safe++;

    }

});

/* Analytics Cards */

const totalItems = pantryItems.length;

const wasteScore =
totalItems === 0
? 100
: Math.round(
((totalItems - expired) / totalItems) * 100
);

document.getElementById(
"totalItemsCard"
).textContent =
totalItems;

document.getElementById(
"expiredItemsCard"
).textContent =
expired;

document.getElementById(
"wasteScore"
).textContent =
wasteScore + "%";

let healthStatus = "";

if(wasteScore >= 90){

    healthStatus =
    "Excellent ✅";

}
else if(wasteScore >= 70){

    healthStatus =
    "Good ⚠️";

}
else{

    healthStatus =
    "Needs Attention ❌";

}

document.getElementById(
"healthStatus"
).textContent =
healthStatus;

document.getElementById(
"categoriesCount"
).textContent =
Object.keys(categoryData).length;

/* Pie Chart */

new Chart(

document.getElementById("categoryChart"),

{
    type:"pie",

    data:{
        labels:Object.keys(categoryData),

        datasets:[{

            data:
            Object.values(categoryData),

            backgroundColor:[
                "#4CAF50",
                "#2196F3",
                "#FF9800",
                "#9C27B0",
                "#E91E63",
                "#009688"
            ]

        }]
    }
}
);

/* Bar Chart */

new Chart(

document.getElementById("statusChart"),

{
    type:"bar",

    data:{

        labels:[
            "Safe",
            "Expiring Soon",
            "Expired"
        ],

        datasets:[{

            label:
            "Food Status",

            data:[
                safe,
                expiring,
                expired
            ],

            backgroundColor:[
                "green",
                "orange",
                "red"
            ]

        }]

    }
}
);

const clearButton =
document.getElementById("clearDataBtn");

clearButton.addEventListener(
"click",
function(){

    const confirmDelete = confirm(
    "Are you sure you want to delete ALL pantry data?"
    );

    if(confirmDelete){

        localStorage.removeItem(
        "pantryItems"
        );

        alert(
        "All pantry data deleted successfully."
        );

        location.reload();

    }

});