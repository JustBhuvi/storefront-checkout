namespace Storefront.Services.Models;

public record CartDto(Guid Id, IReadOnlyList<CartItemDto> Items, int ItemCount, decimal Total);

public record CartItemDto(int ProductId, string Name, string ImageUrl, decimal UnitPrice, int Quantity, decimal LineTotal);
