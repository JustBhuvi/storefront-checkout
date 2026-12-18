using Storefront.Domain.Entities;

namespace Storefront.Domain.Repositories;

public interface ICartRepository
{
    Task<Cart?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    void Add(Cart cart);
    void Remove(Cart cart);
}
