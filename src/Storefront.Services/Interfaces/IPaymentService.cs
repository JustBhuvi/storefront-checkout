using Storefront.Services.Models;

namespace Storefront.Services.Interfaces;

public interface IPaymentService
{
    Task<PaymentSessionDto> StartPaymentAsync(Guid orderId, CancellationToken cancellationToken = default);
    Task<OrderDto> ConfirmPaymentAsync(Guid orderId, ConfirmPaymentRequest request, CancellationToken cancellationToken = default);
}
