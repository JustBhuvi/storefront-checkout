using Storefront.Domain.Exceptions;

namespace Storefront.Domain.Entities;

public class Product
{
    private Product()
    {
    }

    public Product(int id, string name, string description, decimal price, string imageUrl, int stockQuantity)
    {
        if (price <= 0)
        {
            throw new DomainException("Price must be greater than zero.");
        }

        Id = id;
        Name = name;
        Description = description;
        Price = price;
        ImageUrl = imageUrl;
        StockQuantity = stockQuantity;
    }

    public int Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public decimal Price { get; private set; }
    public string ImageUrl { get; private set; } = string.Empty;
    public int StockQuantity { get; private set; }

    public void EnsureAvailable(int quantity)
    {
        if (StockQuantity == 0)
        {
            throw new DomainException($"'{Name}' is out of stock.");
        }

        if (quantity > StockQuantity)
        {
            throw new DomainException($"Only {StockQuantity} of '{Name}' left in stock.");
        }
    }

    public void RemoveStock(int quantity)
    {
        EnsureAvailable(quantity);
        StockQuantity -= quantity;
    }
}
