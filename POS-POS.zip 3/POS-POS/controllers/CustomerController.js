// controllers/CustomerController.js

// Wait for DOM
document.addEventListener("DOMContentLoaded", function () {

    // DOM Elements
    let custIdInput = document.getElementById("cust-id");
    let custNameInput = document.getElementById("cust-name");
    let custAddressInput = document.getElementById("cust-address");
    let custSalaryInput = document.getElementById("cust-salary");

    let btnSaveCust = document.getElementById("btn-save-customer");
    let btnUpdateCust = document.getElementById("btn-update-customer");
    let btnDeleteCust = document.getElementById("btn-delete-customer");
    let btnClearCust = document.getElementById("btn-clear-customer");
    let searchCustInput = document.getElementById("search-customer");
    let custTbody = document.getElementById("customer-tbody");

    // --- 1. Auto Generate Customer ID Function ---
    function generateCustomerId() {
        if (db_customers.length === 0) {
            custIdInput.value = "C001";
        } else {
            // Anthima customer gannawa
            let lastCust = db_customers[db_customers.length - 1];
            let lastIdStr = lastCust.id; // Udaharana: "C001"

            // "C" akura ain kara number eka gannawa
            let idNum = parseInt(lastIdStr.substring(1));

            // Number ekata 1k ekathu kara ayeth "C" ekka pad karanawa (C002)
            let newIdStr = "C" + String(idNum + 1).padStart(3, '0');
            custIdInput.value = newIdStr;
        }
        // User ta manual wenas karanna bari wenna readOnly karanawa
        custIdInput.readOnly = true;
    }

    // --- 2. Initial Execution ---
    generateCustomerId(); // Page load weddi ID ekak hadanawa
    loadCustomerTable();

    // Clear Form
    function clearCustomerForm() {
        generateCustomerId(); // Form clear weddi ayeth Next ID eka set karanawa
        custNameInput.value = "";
        custAddressInput.value = "";
        custSalaryInput.value = "";

        // Clear errors
        document.querySelectorAll("#customer-form .error-msg").forEach(e => e.textContent = "");
    }

    // Load Data to Table
    function loadCustomerTable(data = db_customers) {
        custTbody.innerHTML = "";
        data.forEach(c => {
            let tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${c.id}</td>
                <td>${c.name}</td>
                <td>${c.address}</td>
                <td>Rs. ${parseFloat(c.salary).toFixed(2)}</td>
            `;
            // Row Click Event
            tr.addEventListener("click", () => {
                custIdInput.value = c.id;
                custNameInput.value = c.name;
                custAddressInput.value = c.address;
                custSalaryInput.value = c.salary;

                // Edit karaddi ID eka wenas karanna denna epa
                custIdInput.readOnly = true;

                // Clear errors on row select
                document.querySelectorAll("#customer-form .error-msg").forEach(e => e.textContent = "");
            });
            custTbody.appendChild(tr);
        });
    }

    // Validation Rules
    function validateCustomer() {
        let isValid = true;

        // Name
        if (!/^[A-Za-z\s]+$/.test(custNameInput.value) || custNameInput.value.trim() === "") {
            document.getElementById("cust-name-error").textContent = "Invalid name: Only letters and spaces allowed";
            isValid = false;
        } else {
            document.getElementById("cust-name-error").textContent = "";
        }

        // Address
        if (custAddressInput.value.trim() === "") {
            document.getElementById("cust-address-error").textContent = "Address cannot be empty";
            isValid = false;
        } else {
            document.getElementById("cust-address-error").textContent = "";
        }

        // Salary
        if (!/^[0-9]+(\.[0-9]{1,2})?$/.test(custSalaryInput.value)) {
            document.getElementById("cust-salary-error").textContent = "Invalid salary format";
            isValid = false;
        } else {
            document.getElementById("cust-salary-error").textContent = "";
        }

        return isValid;
    }

    // Save Action
    btnSaveCust.addEventListener("click", () => {
        if (!validateCustomer()) return;

        // Auto generate wena nisa duplicate ID check eka dan ona wenne na
        let newCust = new Customer(
            custIdInput.value,
            custNameInput.value,
            custAddressInput.value,
            custSalaryInput.value
        );

        db_customers.push(newCust);
        loadCustomerTable();
        clearCustomerForm(); // Aluth ID ekak auto hadanawa reset weddi
        updateDashboardRanks();
    });

    // Update Action
    btnUpdateCust.addEventListener("click", () => {
        if (!validateCustomer()) return;

        let index = db_customers.findIndex(c => c.id === custIdInput.value);
        if (index === -1) {
            alert("Customer not found! Cannot update.");
            return;
        }

        db_customers[index].name = custNameInput.value;
        db_customers[index].address = custAddressInput.value;
        db_customers[index].salary = custSalaryInput.value;

        loadCustomerTable();
        clearCustomerForm();
    });

    // Delete Action
    btnDeleteCust.addEventListener("click", () => {
        let index = db_customers.findIndex(c => c.id === custIdInput.value);
        if (index === -1) {
            alert("Please select a valid Customer ID to delete");
            return;
        }

        if (confirm("Are you sure you want to delete this customer?")) {
            db_customers.splice(index, 1);
            loadCustomerTable();
            clearCustomerForm();
            updateDashboardRanks();
        }
    });

    // Clear Action
    btnClearCust.addEventListener("click", clearCustomerForm);

    // Search Action
    searchCustInput.addEventListener("input", (e) => {
        let searchVal = e.target.value.toLowerCase();
        let filtered = db_customers.filter(c =>
            c.id.toLowerCase().includes(searchVal) ||
            c.name.toLowerCase().includes(searchVal)
        );
        loadCustomerTable(filtered);
    });

});