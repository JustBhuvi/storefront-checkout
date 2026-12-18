using Storefront.Domain.Exceptions;

namespace Storefront.Domain.Entities;

public class Cart
{
    public const int MaxQuantityPerItem = 10;

    private readonly List<CartItem> _items = [];

    public Cart()
    {
        Id = Guid.NewGuid();
        CreatedAt = DateTimeOffset.UtcNow;
        UpdatedAt = CreatedAt;
    }

    public Guid Id { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    public DateTimeOffset UpdatedAt { get; private set; }
    public IReadOnlyCollection<CartItem> Items => _items.AsReadOnly();

    public decimal Total => _items.Sum(item => item.LineTotal);
    public bool IsEmpty => _items.Count == 0;

    public void SetQuantity(Product product, int quantity)
    {
        if (quantity < 0 || quantity > MaxQuantityPerItem)
        {
            throw new DomainException($"Quantity must be between 0 and {MaxQuantityPerItem}.");
        }

        var existing = _items.FirstOrDefault(item => item.ProductId == product.Id);

        if (quantity == 0)
        {
            if (existing is not null)
            {
                _items.Remove(existing);
            }
        }
        else
        {
            product.EnsureAvailable(quantity);

            if (existing is null)
            {
                _items.Add(new CartItem(product, quantity));
            }
            else
            {
                existing.Quantity = quantity;
            }
        }

        UpdatedAt = DateTimeOffset.UtcNow;
    }

    public void RemoveItem(int productId)
    {
        _items.RemoveAll(item => item.ProductId == productId);
        UpdatedAt = DateTimeOffset.UtcNow;
    }
}
