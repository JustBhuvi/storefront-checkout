using Storefront.Domain.Entities;
using Storefront.Domain.Repositories;
using Storefront.Services.Exceptions;
using Storefront.Services.Interfaces;
using Storefront.Services.Models;

namespace Storefront.Services;

public class CartService(
    ICartRepository cartRepository,
    IProductRepository productRepository,
    IUnitOfWork unitOfWork) : ICartService
{
    public async Task<CartDto> CreateCartAsync(CancellationToken cancellationToken = default)
    {
        var cart = new Cart();
        cartRepository.Add(cart);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return cart.ToDto();
    }

    public async Task<CartDto> GetCartAsync(Guid cartId, CancellationToken cancellationToken = default)
    {
        var cart = await FindCartAsync(cartId, cancellationToken);
        return cart.ToDto();
    }

    public async Task<CartDto> SetItemQuantityAsync(Guid cartId, int productId, int quantity, CancellationToken cancellationToken = default)
    {
        var cart = await FindCartAsync(cartId, cancellationToken);
        var product = await productRepository.GetByIdAsync(productId, cancellationToken)
            ?? throw new NotFoundException("Product", productId);

        cart.SetQuantity(product, quantity);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return cart.ToDto();
    }

    public async Task<CartDto> RemoveItemAsync(Guid cartId, int productId, CancellationToken cancellationToken = default)
    {
        var cart = await FindCartAsync(cartId, cancellationToken);

        cart.RemoveItem(productId);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return cart.ToDto();
    }

    private async Task<Cart> FindCartAsync(Guid cartId, CancellationToken cancellationToken) =>
        await cartRepository.GetByIdAsync(cartId, cancellationToken)
            ?? throw new NotFoundException("Cart", cartId);
}
