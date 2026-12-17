// =====================================
// SMART PANTRY MOBILE NAVIGATION
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    const navbar = document.querySelector(".navbar");
    const navLinks = document.querySelector(".nav-links");

    if (!navbar || !navLinks) {
        return;
    }

    // Create hamburger menu button

    const menuButton = document.createElement("button");

    menuButton.type = "button";
    menuButton.className = "menu-toggle";
    menuButton.textContent = "☰";

    menuButton.setAttribute("aria-label", "Open navigation menu");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-controls", "mobileNav");

    navLinks.id = "mobileNav";

    // Place button before navigation links

    navbar.insertBefore(menuButton, navLinks);

    // Close menu function

    function closeMenu() {

        navLinks.classList.remove("is-open");

        menuButton.textContent = "☰";

        menuButton.setAttribute("aria-expanded", "false");

        menuButton.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

    }

    // Toggle menu

    menuButton.addEventListener("click", function () {

        const isOpen = navLinks.classList.toggle("is-open");

        menuButton.textContent = isOpen ? "✕" : "☰";

        menuButton.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

    });

    // Close menu when a navigation link is clicked

    navLinks.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", closeMenu);

    });

    // Close menu using Escape key

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            closeMenu();

            if (
                window.matchMedia("(max-width: 900px)").matches
            ) {
                menuButton.focus();
            }

        }

    });

    // Reset menu when returning to desktop layout

    const desktopMode = window.matchMedia("(min-width: 901px)");

    desktopMode.addEventListener("change", function (event) {

        if (event.matches) {
            closeMenu();
        }

    });

});