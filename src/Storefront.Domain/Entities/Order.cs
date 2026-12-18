using Storefront.Domain.Exceptions;

namespace Storefront.Domain.Entities;

public class Order
{
    public const string DefaultCurrency = "INR";

    private readonly List<OrderItem> _items = [];

    private Order()
    {
    }

    private Order(Customer customer, ShippingAddress shippingAddress)
    {
        Id = Guid.NewGuid();
        Customer = customer;
        ShippingAddress = shippingAddress;
        Status = OrderStatus.AwaitingPayment;
        Currency = DefaultCurrency;
        CreatedAt = DateTime.UtcNow;
    }

    public Guid Id { get; private set; }
    public Customer Customer { get; private set; } = null!;
    public ShippingAddress ShippingAddress { get; private set; } = null!;
    public OrderStatus Status { get; private set; }
    public decimal Total { get; private set; }
    public string Currency { get; private set; } = DefaultCurrency;
    public string? PaymentOrderId { get; private set; }
    public string? PaymentId { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime? PaidAt { get; private set; }
    public IReadOnlyCollection<OrderItem> Items => _items.AsReadOnly();

    public static Order FromCart(Cart cart, Customer customer, ShippingAddress shippingAddress)
    {
        if (cart.IsEmpty)
        {
            throw new DomainException("Cannot place an order with an empty cart.");
        }

        var order = new Order(customer, shippingAddress);

        foreach (var cartItem in cart.Items)
        {
            if (!cartItem.Product.IsInStock(cartItem.Quantity))
            {
                throw new DomainException($"Only {cartItem.Product.StockQuantity} of '{cartItem.Product.Name}' left in stock.");
            }

            order._items.Add(new OrderItem(
                cartItem.ProductId,
                cartItem.Product.Name,
                cartItem.Product.Price,
                cartItem.Quantity));
        }

        order.Total = order._items.Sum(item => item.LineTotal);
        return order;
    }

    public void AttachPaymentOrder(string paymentOrderId)
    {
        EnsureAwaitingPayment();
        PaymentOrderId = paymentOrderId;
    }

    public void MarkAsPaid(string paymentOrderId, string paymentId)
    {
        EnsureAwaitingPayment();

        if (PaymentOrderId != paymentOrderId)
        {
            throw new DomainException("Payment does not belong to this order.");
        }

        PaymentId = paymentId;
        Status = OrderStatus.Paid;
        PaidAt = DateTime.UtcNow;
    }

    private void EnsureAwaitingPayment()
    {
        if (Status != OrderStatus.AwaitingPayment)
        {
            throw new DomainException("This order has already been paid.");
        }
    }
}
