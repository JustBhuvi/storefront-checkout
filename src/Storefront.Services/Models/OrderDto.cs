namespace Storefront.Services.Models;

public record OrderDto(
    Guid Id,
    string Status,
    string CustomerName,
    string Email,
    string ShippingAddress,
    IReadOnlyList<OrderItemDto> Items,
    decimal Total,
    string Currency,
    DateTimeOffset CreatedAt,
    DateTimeOffset? PaidAt);

public record OrderItemDto(int ProductId, string Name, decimal UnitPrice, int Quantity, decimal LineTotal);
