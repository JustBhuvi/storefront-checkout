using Microsoft.AspNetCore.Mvc;
using Storefront.Services.Interfaces;
using Storefront.Services.Models;

namespace Storefront.Controllers;

[ApiController]
[Route("api/orders")]
public class OrdersController(IOrderService orderService, IPaymentService paymentService) : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult<OrderDto>> PlaceOrder(PlaceOrderRequest request, CancellationToken cancellationToken)
    {
        var order = await orderService.PlaceOrderAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetOrder), new { orderId = order.Id }, order);
    }

    [HttpGet("{orderId:guid}")]
    public Task<OrderDto> GetOrder(Guid orderId, CancellationToken cancellationToken) =>
        orderService.GetOrderAsync(orderId, cancellationToken);

    [HttpPost("{orderId:guid}/payment")]
    public Task<PaymentSessionDto> StartPayment(Guid orderId, CancellationToken cancellationToken) =>
        paymentService.StartPaymentAsync(orderId, cancellationToken);

    [HttpPost("{orderId:guid}/payment/confirm")]
    public Task<OrderDto> ConfirmPayment(Guid orderId, ConfirmPaymentRequest request, CancellationToken cancellationToken) =>
        paymentService.ConfirmPaymentAsync(orderId, request, cancellationToken);
}
