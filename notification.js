
if ("Notification" in window) {

    if (Notification.permission !== "granted") {

        Notification.requestPermission();

    }

}

const pantryItems =
JSON.parse(localStorage.getItem("pantryItems")) || [];

const notificationContainer =
document.getElementById("notificationContainer");

const today = new Date();

let notifications = [];

pantryItems.forEach(item => {

    const expiry =
    new Date(item.expiryDate);

    const diff =
    Math.ceil(
        (expiry - today) /
        (1000 * 60 * 60 * 24)
    );

    if(diff < 0){

        notifications.push({
            type:"expired",
            message:`❌ ${item.name} has expired.`
        });

    }
    else if(diff === 0){

        notifications.push({
            type:"today",
            message:`🚨 ${item.name} expires today.`
        });

    }
    else if(diff <= 3){

        notifications.push({
            type:"warning",
            message:`⚠ ${item.name} expires in ${diff} day(s).`
        });

    }

});

if(notifications.length === 0){

    notificationContainer.innerHTML =

    `
        <div class="notify-card success">
            ✅ No urgent food alerts.
        </div>
    `;

}
else{

    notifications.forEach(notification => {

        notificationContainer.innerHTML +=

        `
            <div class="notify-card ${notification.type}">
                ${notification.message}
            </div>
        `;

    });

}
/* Browser Notifications */

if (
Notification.permission === "granted"
){

    notifications.forEach(notification => {

        new Notification(
            "Smart Pantry Alert",
            {
                body: notification.message,
                icon: "https://cdn-icons-png.flaticon.com/512/1046/1046857.png"
            }
        );

    });

}