using Microsoft.AspNetCore.Mvc;
using Storefront.Services.Interfaces;
using Storefront.Services.Models;

namespace Storefront.Controllers;

[ApiController]
[Route("api/products")]
public class ProductsController(IProductService productService) : ControllerBase
{
    [HttpGet]
    public Task<IReadOnlyList<ProductDto>> GetProducts(CancellationToken cancellationToken) =>
        productService.GetProductsAsync(cancellationToken);

    [HttpGet("{id:int}")]
    public Task<ProductDto> GetProduct(int id, CancellationToken cancellationToken) =>
        productService.GetProductAsync(id, cancellationToken);
}
