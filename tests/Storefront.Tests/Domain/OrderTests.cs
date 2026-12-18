using Storefront.Domain.Entities;
using Storefront.Domain.Exceptions;

namespace Storefront.Tests.Domain;

public class OrderTests
{
    [Fact]
    public void FromCart_CopiesItemsAndPrices()
    {
        var order = TestData.OrderFor((TestData.Mug(), 2), (TestData.Earbuds(), 1));

        Assert.Equal(OrderStatus.AwaitingPayment, order.Status);
        Assert.Equal(2, order.Items.Count);
        Assert.Equal(2897m, order.Total);
        Assert.Equal("INR", order.Currency);
    }

    [Fact]
    public void FromCart_WithEmptyCart_Throws()
    {
        Assert.Throws<DomainException>(() => Order.FromCart(new Cart(), TestData.Customer, TestData.Address));
    }

    [Fact]
    public void MarkAsPaid_WithMatchingPaymentOrder_SetsStatusAndPaymentId()
    {
        var order = TestData.OrderFor((TestData.Mug(), 1));
        order.AttachPaymentOrder("order_123");

        order.MarkAsPaid("order_123", "pay_456");

        Assert.Equal(OrderStatus.Paid, order.Status);
        Assert.Equal("pay_456", order.PaymentId);
        Assert.NotNull(order.PaidAt);
    }

    [Fact]
    public void MarkAsPaid_WithDifferentPaymentOrder_Throws()
    {
        var order = TestData.OrderFor((TestData.Mug(), 1));
        order.AttachPaymentOrder("order_123");

        Assert.Throws<DomainException>(() => order.MarkAsPaid("order_999", "pay_456"));
        Assert.Equal(OrderStatus.AwaitingPayment, order.Status);
    }

    [Fact]
    public void MarkAsPaid_Twice_Throws()
    {
        var order = TestData.OrderFor((TestData.Mug(), 1));
        order.AttachPaymentOrder("order_123");
        order.MarkAsPaid("order_123", "pay_456");

        Assert.Throws<DomainException>(() => order.MarkAsPaid("order_123", "pay_456"));
    }
}
