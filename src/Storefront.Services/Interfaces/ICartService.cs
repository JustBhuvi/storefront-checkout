using Storefront.Services.Models;

namespace Storefront.Services.Interfaces;

public interface ICartService
{
    Task<CartDto> CreateCartAsync(CancellationToken cancellationToken = default);
    Task<CartDto> GetCartAsync(Guid cartId, CancellationToken cancellationToken = default);
    Task<CartDto> SetItemQuantityAsync(Guid cartId, int productId, int quantity, CancellationToken cancellationToken = default);
    Task<CartDto> RemoveItemAsync(Guid cartId, int productId, CancellationToken cancellationToken = default);
}
