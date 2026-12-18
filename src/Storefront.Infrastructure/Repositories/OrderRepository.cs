using Microsoft.EntityFrameworkCore;
using Storefront.Domain.Entities;
using Storefront.Domain.Repositories;
using Storefront.Infrastructure.Persistence;

namespace Storefront.Infrastructure.Repositories;

internal class OrderRepository(StoreDbContext dbContext) : IOrderRepository
{
    public Task<Order?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        dbContext.Orders
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == id, cancellationToken);

    public void Add(Order order) => dbContext.Orders.Add(order);
}
