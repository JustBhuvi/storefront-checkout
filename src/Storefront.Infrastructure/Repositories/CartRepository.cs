using Microsoft.EntityFrameworkCore;
using Storefront.Domain.Entities;
using Storefront.Domain.Repositories;
using Storefront.Infrastructure.Persistence;

namespace Storefront.Infrastructure.Repositories;

internal class CartRepository(StoreDbContext dbContext) : ICartRepository
{
    public Task<Cart?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        dbContext.Carts
            .Include(c => c.Items)
            .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

    public void Add(Cart cart) => dbContext.Carts.Add(cart);

    public void Remove(Cart cart) => dbContext.Carts.Remove(cart);
}
