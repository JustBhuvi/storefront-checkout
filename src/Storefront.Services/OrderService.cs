using Storefront.Domain.Entities;
using Storefront.Domain.Repositories;
using Storefront.Services.Exceptions;
using Storefront.Services.Interfaces;
using Storefront.Services.Models;

namespace Storefront.Services;

public class OrderService(
    ICartRepository cartRepository,
    IOrderRepository orderRepository,
    IUnitOfWork unitOfWork) : IOrderService
{
    public async Task<OrderDto> PlaceOrderAsync(PlaceOrderRequest request, CancellationToken cancellationToken = default)
    {
        var cart = await cartRepository.GetByIdAsync(request.CartId, cancellationToken)
            ?? throw new NotFoundException("Cart", request.CartId);

        var customer = new Customer(request.Name.Trim(), request.Email.Trim(), request.Phone);
        var address = new ShippingAddress(request.AddressLine.Trim(), request.City.Trim(), request.State.Trim(), request.PostalCode);

        var order = Order.FromCart(cart, customer, address);

        orderRepository.Add(order);
        cartRepository.Remove(cart);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return order.ToDto();
    }

    public async Task<OrderDto> GetOrderAsync(Guid orderId, CancellationToken cancellationToken = default)
    {
        var order = await orderRepository.GetByIdAsync(orderId, cancellationToken)
            ?? throw new NotFoundException("Order", orderId);

        return order.ToDto();
    }
}
