using Storefront.Domain.Entities;

namespace Storefront.Tests;

internal static class TestData
{
    public static Product Mug(int stock = 10) =>
        new(1, "Coffee Mug", "A mug", 449m, "/images/mug.svg", stock);

    public static Product Earbuds(int stock = 5) =>
        new(2, "Wireless Earbuds", "Earbuds", 1999m, "/images/earbuds.svg", stock);

    public static Customer Customer => new("Asha Rao", "asha@example.com", "9876543210");

    public static ShippingAddress Address => new("12 MG Road", "Bengaluru", "Karnataka", "560001");

    public static Order OrderFor(params (Product Product, int Quantity)[] lines)
    {
        var cart = new Cart();
        foreach (var (product, quantity) in lines)
        {
            cart.SetQuantity(product, quantity);
        }

        return Order.FromCart(cart, Customer, Address);
    }
}
