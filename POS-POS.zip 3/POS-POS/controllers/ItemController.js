// controllers/ItemController.js

document.addEventListener("DOMContentLoaded", function () {

    // DOM Elements
    let itemCodeInput = document.getElementById("item-code");
    let itemNameInput = document.getElementById("item-name");
    let itemPriceInput = document.getElementById("item-price");
    let itemQtyInput = document.getElementById("item-qty");

    let btnSaveItem = document.getElementById("btn-save-item");
    let btnUpdateItem = document.getElementById("btn-update-item");
    let btnDeleteItem = document.getElementById("btn-delete-item");
    let btnClearItem = document.getElementById("btn-clear-item");
    let searchItemInput = document.getElementById("search-item");
    let itemTbody = document.getElementById("item-tbody");

    // --- 1. Auto Generate Item Code Function ---
    function generateItemCode() {
        if (db_items.length === 0) {
            itemCodeInput.value = "I001";
        } else {
            // Anthima item eka gannawa
            let lastItem = db_items[db_items.length - 1];
            let lastCodeStr = lastItem.code; // Udaharana: "I001"

            // "I" akura ain kara number eka gannawa
            let idNum = parseInt(lastCodeStr.substring(1));

            // Number ekata 1k ekathu kara ayeth "I" ekka pad karanawa (I002)
            let newCodeStr = "I" + String(idNum + 1).padStart(3, '0');
            itemCodeInput.value = newCodeStr;
        }
        // User ta manual wenas karanna bari wenna readOnly karanawa
        itemCodeInput.readOnly = true;
    }

    // --- 2. Initial Execution ---
    generateItemCode(); // Page eka load weddi aluth ID ekak hadanawa
    loadItemTable();

    // Clear Form
    function clearItemForm() {
        generateItemCode(); // Clear karaddi ayeth aluth ID ekak hadanawa
        itemNameInput.value = "";
        itemPriceInput.value = "";
        itemQtyInput.value = "";

        // Clear errors
        document.querySelectorAll("#item-form .error-msg").forEach(e => e.textContent = "");
    }

    // Load Data
    function loadItemTable(data = db_items) {
        itemTbody.innerHTML = "";
        data.forEach(item => {
            let tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${item.code}</td>
                <td>${item.name}</td>
                <td>Rs. ${item.price.toFixed(2)}</td>
                <td>${item.qtyOnHand}</td>
            `;
            // Row Click
            tr.addEventListener("click", () => {
                itemCodeInput.value = item.code;
                itemNameInput.value = item.name;
                itemPriceInput.value = item.price;
                itemQtyInput.value = item.qtyOnHand;

                // Edit karanna click karama readOnly true thiyenna ona
                itemCodeInput.readOnly = true;

                // Clear errors on select
                document.querySelectorAll("#item-form .error-msg").forEach(e => e.textContent = "");
            });
            itemTbody.appendChild(tr);
        });
    }



    // Validation
    function validateItem() {
        let isValid = true;

        // Name
        if (itemNameInput.value.trim() === "") {
            document.getElementById("item-name-error").textContent = "Item name cannot be empty";
            isValid = false;
        } else {
            document.getElementById("item-name-error").textContent = "";
        }

        // Price
        if (!/^[0-9]+(\.[0-9]{1,2})?$/.test(itemPriceInput.value) || parseFloat(itemPriceInput.value) <= 0) {
            document.getElementById("item-price-error").textContent = "Invalid price";
            isValid = false;
        } else {
            document.getElementById("item-price-error").textContent = "";
        }

        // Qty
        if (!/^[0-9]+$/.test(itemQtyInput.value) || parseInt(itemQtyInput.value) < 0) {
            document.getElementById("item-qty-error").textContent = "Invalid quantity";
            isValid = false;
        } else {
            document.getElementById("item-qty-error").textContent = "";
        }

        return isValid;
    }

    // Save
    btnSaveItem.addEventListener("click", () => {
        if (!validateItem()) return;

        // Code eka auto genarate nisa duplicate check eka ona wenne na, 
        // eth oyaage existing Item class eka anuwa meka save wenawa
        let newItem = new Item(
            itemCodeInput.value,
            itemNameInput.value,
            parseFloat(itemPriceInput.value),
            parseInt(itemQtyInput.value)
        );

        db_items.push(newItem);
        loadItemTable();
        clearItemForm(); // Save unata passe aluth ID ekak auto generate wenawa
        updateDashboardRanks();
    });

    // Update
    btnUpdateItem.addEventListener("click", () => {
        if (!validateItem()) return;

        let index = db_items.findIndex(i => i.code === itemCodeInput.value);
        if (index === -1) {
            alert("Item not found! Cannot update.");
            return;
        }

        db_items[index].name = itemNameInput.value;
        db_items[index].price = parseFloat(itemPriceInput.value);
        db_items[index].qtyOnHand = parseInt(itemQtyInput.value);

        loadItemTable();
        clearItemForm();
    });

    // Delete
    btnDeleteItem.addEventListener("click", () => {
        let index = db_items.findIndex(i => i.code === itemCodeInput.value);
        if (index === -1) {
            alert("Please select a valid Item to delete");
            return;
        }

        if (confirm("Are you sure you want to delete this item?")) {
            db_items.splice(index, 1);
            loadItemTable();
            clearItemForm();
            updateDashboardRanks();
        }
    });

    // Clear
    btnClearItem.addEventListener("click", clearItemForm);

    // Search
    searchItemInput.addEventListener("input", (e) => {
        let searchVal = e.target.value.toLowerCase();
        let filtered = db_items.filter(i =>
            i.code.toLowerCase().includes(searchVal) ||
            i.name.toLowerCase().includes(searchVal)
        );
        loadItemTable(filtered);
    });

});