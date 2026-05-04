// controllers/OrderController.js

var current_cart = [];

document.addEventListener("DOMContentLoaded", function () {

    // Global function to be called from NavigationController when Order section opens
    window.setupOrderSection = function () {
        generateOrderId();
        setCurrentDate();
        loadCustomerCombobox();
        loadItemCombobox();
    }

    // DOM Elements
    const orderIdInput = document.getElementById("order-id");
    const orderDateInput = document.getElementById("order-date");

    const custSelect = document.getElementById("order-cust-id");
    const custNameLbl = document.getElementById("order-cust-name");
    const custSalaryLbl = document.getElementById("order-cust-salary");
    const custAddressLbl = document.getElementById("order-cust-address");

    const itemSelect = document.getElementById("order-item-code");
    const itemNameLbl = document.getElementById("order-item-name");
    const itemPriceLbl = document.getElementById("order-item-price");
    const itemQtyLbl = document.getElementById("order-item-qty");

    const buyQtyInput = document.getElementById("order-buy-qty");
    const btnAddCart = document.getElementById("btn-add-cart");
    const cartTbody = document.getElementById("cart-tbody");

    const lblTotal = document.getElementById("lbl-total");
    const lblSubTotal = document.getElementById("lbl-sub-total");
    const txtCash = document.getElementById("txt-cash");
    const txtDiscount = document.getElementById("txt-discount");
    const txtBalance = document.getElementById("txt-balance");
    const btnPlaceOrder = document.getElementById("btn-place-order");

    const searchOrderId = document.getElementById("search-order-id");
    const btnSearchOrder = document.getElementById("btn-search-order");

    let grandTotal = 0;
    let subTotal = 0; // after discount

    // Helpers
    function generateOrderId() {
        if (db_orders.length === 0) {
            orderIdInput.value = "O001";
        } else {
            let lastOrder = db_orders[db_orders.length - 1];
            let lastIdStr = lastOrder.orderId; // O001
            let idNum = parseInt(lastIdStr.substring(1));
            let newIdStr = "O" + String(idNum + 1).padStart(3, '0');
            orderIdInput.value = newIdStr;
        }
    }

    function setCurrentDate() {
        let date = new Date();
        orderDateInput.value = date.toISOString().split('T')[0];
    }

    function loadCustomerCombobox() {
        custSelect.innerHTML = `<option value="" disabled selected>Select a customer...</option>`;
        db_customers.forEach(c => {
            let opt = document.createElement("option");
            opt.value = c.id;
            opt.textContent = `${c.id} - ${c.name}`;
            custSelect.appendChild(opt);
        });
    }

    function loadItemCombobox() {
        itemSelect.innerHTML = `<option value="" disabled selected>Select an item...</option>`;
        db_items.forEach(i => {
            let opt = document.createElement("option");
            opt.value = i.code;
            opt.textContent = `${i.code} - ${i.name}`;
            itemSelect.appendChild(opt);
        });
    }

    // ComboBox Change Events
    custSelect.addEventListener("change", function () {
        let cId = this.value;
        let c = db_customers.find(cx => cx.id === cId);
        if (c) {
            custNameLbl.textContent = c.name;
            custSalaryLbl.textContent = c.salary;
            custAddressLbl.textContent = c.address;
        }
    });

    itemSelect.addEventListener("change", function () {
        let iCode = this.value;
        let it = db_items.find(ix => ix.code === iCode);
        if (it) {
            itemNameLbl.textContent = it.name;
            itemPriceLbl.textContent = it.price.toFixed(2);
            itemQtyLbl.textContent = it.qtyOnHand;
            buyQtyInput.focus();
        }
    });

    // Add to Cart Logic
    btnAddCart.addEventListener("click", () => {
        let iCode = itemSelect.value;
        let buyQty = parseInt(buyQtyInput.value);

        if (!iCode) { alert("Please select an item."); return; }
        if (isNaN(buyQty) || buyQty <= 0) { alert("Invalid buy quantity."); return; }

        let it = db_items.find(ix => ix.code === iCode);

        // Find existing index in cart for current item
        let existingCartItemIndex = current_cart.findIndex(cx => cx.itemCode === iCode);
        let totalRequestedQty = buyQty;

        if (existingCartItemIndex !== -1) {
            totalRequestedQty += current_cart[existingCartItemIndex].qty;
        }

        // Validate QTY
        if (totalRequestedQty > it.qtyOnHand) {
            alert(`Not enough stock. Available: ${it.qtyOnHand}`);
            return;
        }

        let total = parseFloat(it.price) * buyQty;

        if (existingCartItemIndex !== -1) {
            // Update duplicated quantity
            current_cart[existingCartItemIndex].qty += buyQty;
            current_cart[existingCartItemIndex].total += total;
        } else {
            // Add new cart item
            let cartItem = new CartItem(it.code, it.name, it.price, buyQty, total);
            current_cart.push(cartItem);
        }

        loadCartTable();
        calculateTotals();
        buyQtyInput.value = "";
    });

    // Load Cart into Table
    function loadCartTable() {
        if (current_cart.length === 0) {
            cartTbody.innerHTML = `
                <tr class="empty-state-row">
                    <td colspan="6" class="text-center text-muted"><i class="fa-solid fa-cart-shopping mb-2"></i><br>Cart is empty. Add items to proceed.</td>
                </tr>
            `;
            return;
        }

        cartTbody.innerHTML = "";
        current_cart.forEach((cItem, index) => {
            let tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${cItem.itemCode}</td>
                <td>${cItem.itemName}</td>
                <td>${cItem.unitPrice.toFixed(2)}</td>
                <td>${cItem.qty}</td>
                <td>${cItem.total.toFixed(2)}</td>
                <td>
                    <button class="btn btn-danger btn-remove" data-index="${index}"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            cartTbody.appendChild(tr);
        });

        // Add event listeners to remove buttons
        document.querySelectorAll(".btn-remove").forEach(btn => {
            btn.addEventListener("click", function () {
                let idx = this.getAttribute("data-index");
                current_cart.splice(idx, 1);
                loadCartTable();
                calculateTotals();
            });
        });
    }

    // Totals and Disocunt Logic
    function calculateTotals() {
        grandTotal = current_cart.reduce((sum, item) => sum + item.total, 0);
        lblTotal.textContent = grandTotal.toFixed(2);

        updateSubTotal();
    }

    function updateSubTotal() {
        let discountPercent = parseFloat(txtDiscount.value);
        if (isNaN(discountPercent) || discountPercent < 0) discountPercent = 0;

        let discountVal = (grandTotal * discountPercent) / 100;
        subTotal = grandTotal - discountVal;

        lblSubTotal.textContent = subTotal.toFixed(2);
        updateBalance();
    }

    txtDiscount.addEventListener("input", updateSubTotal);

    // Balance calc
    function updateBalance() {
        let cash = parseFloat(txtCash.value);
        if (isNaN(cash)) cash = 0;

        let balance = cash - subTotal;
        txtBalance.value = balance.toFixed(2);
    }

    txtCash.addEventListener("input", updateBalance);

    // Place Order
    btnPlaceOrder.addEventListener("click", () => {
        if (current_cart.length === 0) { alert("Cart is empty!"); return; }
        if (!custSelect.value) { alert("Please select a customer."); return; }

        let cash = parseFloat(txtCash.value);
        if (isNaN(cash) || cash < subTotal) {
            alert("Insufficient Cash!");
            return;
        }

        // Apply changes to db_items
        current_cart.forEach(cItem => {
            let dbIt = db_items.find(i => i.code === cItem.itemCode);
            if (dbIt) {
                dbIt.qtyOnHand -= cItem.qty;
            }
        });

        let newOrder = new Order(
            orderIdInput.value,
            orderDateInput.value,
            custSelect.value,
            custNameLbl.textContent,
            grandTotal, // total before discount
            txtDiscount.value || 0,
            subTotal, // total after discount
            [...current_cart] // deep copy array
        );

        db_orders.push(newOrder);
        alert(`Order Placed Successfully. ID: ${newOrder.orderId}`);

        // Reset
        current_cart = [];
        loadCartTable();
        txtCash.value = "";
        txtDiscount.value = "";
        txtBalance.value = "";
        lblTotal.textContent = "0.00";
        lblSubTotal.textContent = "0.00";
        buyQtyInput.value = "";
        generateOrderId();

        // Re-load combo boxes for items to refresh Qtys
        if (typeof loadItemTable === 'function') loadItemTable(); // In case item table logic is global, but not possible here easily since scopes.
        // Dashboard
        updateDashboardRanks();
    });

    // Search Order History
    btnSearchOrder.addEventListener("click", () => {
        let sid = searchOrderId.value.trim();
        if (!sid) return;

        let o = db_orders.find(ox => ox.orderId === sid);
        if (o) {
            // Set basic details
            orderIdInput.value = o.orderId;
            orderDateInput.value = o.date;

            custSelect.value = o.customerId;
            custNameLbl.textContent = o.customerName;

            // Load Cart directly to display mode
            current_cart = []; // empty current cart
            cartTbody.innerHTML = "";
            o.cartItems.forEach(cItem => {
                let tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${cItem.itemCode}</td>
                    <td>${cItem.itemName}</td>
                    <td>${cItem.unitPrice.toFixed(2)}</td>
                    <td>${cItem.qty}</td>
                    <td>${cItem.total.toFixed(2)}</td>
                    <td><span class="text-info">Past Order</span></td>
                `;
                cartTbody.appendChild(tr);
            });

            lblTotal.textContent = parseFloat(o.subTotal).toFixed(2); // In model the param order varies, subtotal is total, grandtotal is after disc. Watch out.

            lblTotal.textContent = parseFloat(o.subTotal).toFixed(2); // Total before discount
            lblSubTotal.textContent = parseFloat(o.grandTotal).toFixed(2); // Total after discount

            txtDiscount.value = o.discount;

            alert("Order Details Loaded.");
        } else {
            alert("Order not found!");
        }
    });

    // Function to load all orders into History Table
    function loadAllOrdersToHistory() {
        const historyTbody = document.getElementById("history-tbody");
        historyTbody.innerHTML = ""; // Clear existing rows

        db_orders.forEach(order => {
            let tr = document.createElement("tr");
            tr.innerHTML = `
            <td><strong>${order.orderId}</strong></td>
            <td>${order.date}</td>
            <td>${order.customerName}</td>
            <td>${order.subTotal.toFixed(2)}</td>
            <td>${order.discount}%</td>
            <td><span class="badge bg-success" style="font-size: 14px;">LKR ${order.grandTotal.toFixed(2)}</span></td>
        `;
            historyTbody.appendChild(tr);
        });
    }

    // Update your Place Order Button Event
    btnPlaceOrder.addEventListener("click", () => {
        // ... (Oyaage existing code eka methana thiyenawa) ...

        // Anthimata meka add karanna:
        loadAllOrdersToHistory();
    });

    // Page eka load wedith history eka load wenna ona nam:
    document.addEventListener("DOMContentLoaded", function () {
        loadAllOrdersToHistory();
    });

});
