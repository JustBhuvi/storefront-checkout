namespace Storefront.Services.Models;

public record ProductDto(int Id, string Name, string Description, decimal Price, string ImageUrl, bool InStock);
