using Microsoft.AspNetCore.Mvc;
using Storefront.Services.Interfaces;
using Storefront.Services.Models;

namespace Storefront.Controllers;

[ApiController]
[Route("api/carts")]
public class CartsController(ICartService cartService) : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult<CartDto>> CreateCart(CancellationToken cancellationToken)
    {
        var cart = await cartService.CreateCartAsync(cancellationToken);
        return CreatedAtAction(nameof(GetCart), new { cartId = cart.Id }, cart);
    }

    [HttpGet("{cartId:guid}")]
    public Task<CartDto> GetCart(Guid cartId, CancellationToken cancellationToken) =>
        cartService.GetCartAsync(cartId, cancellationToken);

    [HttpPut("{cartId:guid}/items/{productId:int}")]
    public Task<CartDto> SetItemQuantity(Guid cartId, int productId, SetCartItemRequest request, CancellationToken cancellationToken) =>
        cartService.SetItemQuantityAsync(cartId, productId, request.Quantity, cancellationToken);

    [HttpDelete("{cartId:guid}/items/{productId:int}")]
    public Task<CartDto> RemoveItem(Guid cartId, int productId, CancellationToken cancellationToken) =>
        cartService.RemoveItemAsync(cartId, productId, cancellationToken);
}
