using Storefront.Services.Models;

namespace Storefront.Services.Interfaces;

public interface IOrderService
{
    Task<OrderDto> PlaceOrderAsync(PlaceOrderRequest request, CancellationToken cancellationToken = default);
    Task<OrderDto> GetOrderAsync(Guid orderId, CancellationToken cancellationToken = default);
}
