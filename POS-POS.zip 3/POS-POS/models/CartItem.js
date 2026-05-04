// models/CartItem.js

class CartItem {
    constructor(itemCode, itemName, unitPrice, qty, total) {
        this.itemCode = itemCode;
        this.itemName = itemName;
        this.unitPrice = parseFloat(unitPrice);
        this.qty = parseInt(qty);
        this.total = parseFloat(total);
    }
}
