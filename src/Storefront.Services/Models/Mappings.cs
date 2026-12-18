using Storefront.Domain.Entities;

namespace Storefront.Services.Models;

internal static class Mappings
{
    public static ProductDto ToDto(this Product product) =>
        new(product.Id, product.Name, product.Description, product.Price, product.ImageUrl, product.StockQuantity > 0);

    public static CartDto ToDto(this Cart cart)
    {
        var items = cart.Items
            .OrderBy(item => item.Product.Name)
            .Select(item => new CartItemDto(
                item.ProductId,
                item.Product.Name,
                item.Product.ImageUrl,
                item.Product.Price,
                item.Quantity,
                item.LineTotal))
            .ToList();

        return new CartDto(cart.Id, items, items.Sum(item => item.Quantity), cart.Total);
    }

    public static OrderDto ToDto(this Order order)
    {
        var address = order.ShippingAddress;
        var items = order.Items
            .Select(item => new OrderItemDto(item.ProductId, item.ProductName, item.UnitPrice, item.Quantity, item.LineTotal))
            .ToList();

        return new OrderDto(
            order.Id,
            order.Status.ToString(),
            order.Customer.Name,
            order.Customer.Email,
            $"{address.Line1}, {address.City}, {address.State} {address.PostalCode}",
            items,
            order.Total,
            order.Currency,
            order.CreatedAt,
            order.PaidAt);
    }
}
