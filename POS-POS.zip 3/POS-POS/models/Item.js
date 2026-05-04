// models/Item.js

class Item {
    constructor(code, name, price, qtyOnHand) {
        this.code = code;
        this.name = name;
        this.price = parseFloat(price);
        this.qtyOnHand = parseInt(qtyOnHand);
    }
}
