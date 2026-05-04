// controllers/NavigationController.js

document.addEventListener("DOMContentLoaded", function() {
    
    // --- Clock Logic ---
    let timeElement = document.getElementById("current-time");
    function updateClock() {
        const now = new Date();
        const options = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
        timeElement.textContent = now.toLocaleTimeString([], options);
    }
    setInterval(updateClock, 1000);
    updateClock();

    // --- SPA Navigation Logic ---
    let navItems = document.querySelectorAll(".nav-item");
    let sections = document.querySelectorAll(".section");
    let pageTitle = document.getElementById("page-title");
    let pageSubtitle = document.getElementById("page-subtitle");

    // Section Titles configuration
    let titles = {
        "dashboard-section": { title: "Dashboard", subtitle: "Welcome to POS Pro Administration" },
        "customer-section": { title: "Customers", subtitle: "Manage your customers directory" },
        "item-section": { title: "Items", subtitle: "Manage your inventory and products" },
        "order-section": { title: "Place Order", subtitle: "Process a new customer order" }
    };

    navItems.forEach(item => {
        item.addEventListener("click", function() {
            // 1. Remove active class from all nav items
            navItems.forEach(nav => nav.classList.remove("active"));
            
            // 2. Add active class to clicked nav item
            this.classList.add("active");
            
            // 3. Hide all sections
            sections.forEach(sec => {
                sec.style.display = "none";
                sec.classList.remove("active-section");
            });
            
            // 4. Show the target section
            const targetSectionId = this.getAttribute("data-section");
            const targetSection = document.getElementById(targetSectionId);
            if (targetSection) {
                targetSection.style.display = "block";
                targetSection.classList.add("active-section");
                
                // Update titles
                if(titles[targetSectionId]) {
                    pageTitle.textContent = titles[targetSectionId].title;
                    pageSubtitle.textContent = titles[targetSectionId].subtitle;
                }
            }

            // Trigger re-rendering or specific logic based on section
            if(targetSectionId === 'dashboard-section') {
                updateDashboardRanks();
            } else if(targetSectionId === 'order-section') {
                // If we enter the order section, setup combos via global method in OrderController
                if (typeof setupOrderSection === 'function') {
                    setupOrderSection();
                }
            }
        });
    });

    // --- Tab Key Prevention Global Logic ---
    // User requested: "Disable tab key default focusing"
    document.addEventListener("keydown", function(e) {
        if (e.key === "Tab") {
            e.preventDefault();
        }
    });

    // --- Logout Logic ---
    const btnLogout = document.getElementById("btn-logout");
    if (btnLogout) {
        btnLogout.addEventListener("click", function() {
            // In a real application, you might clear session/local storage here
            window.location.href = "login.html";
        });
    }
});

// Update dashboard global logic
function updateDashboardRanks() {
    document.getElementById("dashboard-customer-count").textContent = db_customers.length;
    document.getElementById("dashboard-item-count").textContent = db_items.length;
    document.getElementById("dashboard-order-count").textContent = db_orders.length;
}
