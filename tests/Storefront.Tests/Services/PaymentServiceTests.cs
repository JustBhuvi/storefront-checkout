using NSubstitute;
using Storefront.Domain.Entities;
using Storefront.Domain.Payments;
using Storefront.Domain.Repositories;
using Storefront.Services;
using Storefront.Services.Exceptions;
using Storefront.Services.Models;

namespace Storefront.Tests.Services;

public class PaymentServiceTests
{
    private readonly IOrderRepository _orders = Substitute.For<IOrderRepository>();
    private readonly IProductRepository _products = Substitute.For<IProductRepository>();
    private readonly IPaymentGateway _gateway = Substitute.For<IPaymentGateway>();
    private readonly IUnitOfWork _unitOfWork = Substitute.For<IUnitOfWork>();
    private readonly PaymentService _service;

    public PaymentServiceTests()
    {
        _service = new PaymentService(_orders, _products, _gateway, _unitOfWork);
    }

    [Fact]
    public async Task StartPayment_SendsAmountInPaise_AndRemembersGatewayOrder()
    {
        var order = TestData.OrderFor((TestData.Mug(), 2));
        _orders.GetByIdAsync(order.Id, Arg.Any<CancellationToken>()).Returns(order);
        _gateway.CreateOrderAsync(89800, "INR", Arg.Any<string>(), Arg.Any<CancellationToken>())
            .Returns(new GatewayOrder("order_abc", 89800, "INR"));

        var session = await _service.StartPaymentAsync(order.Id);

        Assert.Equal("order_abc", session.GatewayOrderId);
        Assert.Equal(89800, session.Amount);
        Assert.Equal("order_abc", order.PaymentOrderId);
        await _unitOfWork.Received(1).SaveChangesAsync(Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task ConfirmPayment_WithValidSignature_MarksOrderPaidAndReducesStock()
    {
        var mug = TestData.Mug(stock: 10);
        var order = TestData.OrderFor((mug, 3));
        order.AttachPaymentOrder("order_abc");

        _orders.GetByIdAsync(order.Id, Arg.Any<CancellationToken>()).Returns(order);
        _products.GetByIdsAsync(Arg.Any<IEnumerable<int>>(), Arg.Any<CancellationToken>()).Returns([mug]);
        _gateway.IsSignatureValid("order_abc", "pay_1", "good").Returns(true);

        var result = await _service.ConfirmPaymentAsync(order.Id, Confirmation("order_abc", "pay_1", "good"));

        Assert.Equal(nameof(OrderStatus.Paid), result.Status);
        Assert.Equal(7, mug.StockQuantity);
        await _unitOfWork.Received(1).SaveChangesAsync(Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task ConfirmPayment_WithInvalidSignature_LeavesOrderUnpaid()
    {
        var order = TestData.OrderFor((TestData.Mug(), 1));
        order.AttachPaymentOrder("order_abc");

        _orders.GetByIdAsync(order.Id, Arg.Any<CancellationToken>()).Returns(order);
        _gateway.IsSignatureValid(Arg.Any<string>(), Arg.Any<string>(), Arg.Any<string>()).Returns(false);

        await Assert.ThrowsAsync<PaymentVerificationException>(
            () => _service.ConfirmPaymentAsync(order.Id, Confirmation("order_abc", "pay_1", "forged")));

        Assert.Equal(OrderStatus.AwaitingPayment, order.Status);
        await _unitOfWork.DidNotReceive().SaveChangesAsync(Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task ConfirmPayment_ForUnknownOrder_ThrowsNotFound()
    {
        await Assert.ThrowsAsync<NotFoundException>(
            () => _service.ConfirmPaymentAsync(Guid.NewGuid(), Confirmation("order_abc", "pay_1", "good")));
    }

    private static ConfirmPaymentRequest Confirmation(string gatewayOrderId, string paymentId, string signature) =>
        new() { GatewayOrderId = gatewayOrderId, PaymentId = paymentId, Signature = signature };
}
