// models/Order.js

class Order {
    constructor(orderId, date, customerId, customerName, subTotal, discount, grandTotal, cartItems) {
        this.orderId = orderId;
        this.date = date;
        this.customerId = customerId;
        this.customerName = customerName;
        this.subTotal = parseFloat(subTotal);
        this.discount = parseFloat(discount);
        this.grandTotal = parseFloat(grandTotal);
        this.cartItems = cartItems; // Array of CartItem objects
    }
}
