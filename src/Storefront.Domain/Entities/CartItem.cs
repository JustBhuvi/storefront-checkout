namespace Storefront.Domain.Entities;

public class CartItem
{
    private CartItem()
    {
    }

    internal CartItem(Product product, int quantity)
    {
        Product = product;
        ProductId = product.Id;
        Quantity = quantity;
    }

    public int Id { get; private set; }
    public int ProductId { get; private set; }
    public Product Product { get; private set; } = null!;
    public int Quantity { get; internal set; }

    public decimal LineTotal => Product.Price * Quantity;
}
