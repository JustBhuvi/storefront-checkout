using Storefront.Domain.Entities;
using Storefront.Domain.Payments;
using Storefront.Domain.Repositories;
using Storefront.Services.Exceptions;
using Storefront.Services.Interfaces;
using Storefront.Services.Models;

namespace Storefront.Services;

public class PaymentService(
    IOrderRepository orderRepository,
    IProductRepository productRepository,
    IPaymentGateway paymentGateway,
    IUnitOfWork unitOfWork) : IPaymentService
{
    public async Task<PaymentSessionDto> StartPaymentAsync(Guid orderId, CancellationToken cancellationToken = default)
    {
        var order = await FindOrderAsync(orderId, cancellationToken);

        var amountInPaise = (long)Math.Round(order.Total * 100, MidpointRounding.AwayFromZero);
        var gatewayOrder = await paymentGateway.CreateOrderAsync(amountInPaise, order.Currency, order.Id.ToString("N"), cancellationToken);

        order.AttachPaymentOrder(gatewayOrder.Id);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new PaymentSessionDto(
            paymentGateway.Name,
            paymentGateway.PublicKey,
            gatewayOrder.Id,
            gatewayOrder.Amount,
            gatewayOrder.Currency,
            order.Id,
            order.Customer.Name,
            order.Customer.Email,
            order.Customer.Phone);
    }

    public async Task<OrderDto> ConfirmPaymentAsync(Guid orderId, ConfirmPaymentRequest request, CancellationToken cancellationToken = default)
    {
        var order = await FindOrderAsync(orderId, cancellationToken);

        if (!paymentGateway.IsSignatureValid(request.GatewayOrderId, request.PaymentId, request.Signature))
        {
            throw new PaymentVerificationException();
        }

        order.MarkAsPaid(request.GatewayOrderId, request.PaymentId);
        await ReduceStockAsync(order, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return order.ToDto();
    }

    private async Task ReduceStockAsync(Order order, CancellationToken cancellationToken)
    {
        var products = await productRepository.GetByIdsAsync(order.Items.Select(item => item.ProductId), cancellationToken);
        var productsById = products.ToDictionary(product => product.Id);

        foreach (var item in order.Items)
        {
            productsById[item.ProductId].RemoveStock(item.Quantity);
        }
    }

    private async Task<Order> FindOrderAsync(Guid orderId, CancellationToken cancellationToken) =>
        await orderRepository.GetByIdAsync(orderId, cancellationToken)
            ?? throw new NotFoundException("Order", orderId);
}
