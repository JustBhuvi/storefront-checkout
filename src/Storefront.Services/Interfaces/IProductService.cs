using Storefront.Services.Models;

namespace Storefront.Services.Interfaces;

public interface IProductService
{
    Task<IReadOnlyList<ProductDto>> GetProductsAsync(CancellationToken cancellationToken = default);
    Task<ProductDto> GetProductAsync(int id, CancellationToken cancellationToken = default);
}
