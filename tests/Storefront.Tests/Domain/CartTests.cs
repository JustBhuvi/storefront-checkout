using Storefront.Domain.Entities;
using Storefront.Domain.Exceptions;

namespace Storefront.Tests.Domain;

public class CartTests
{
    [Fact]
    public void SetQuantity_AddsNewItem_AndUpdatesTotal()
    {
        var cart = new Cart();

        cart.SetQuantity(TestData.Mug(), 2);
        cart.SetQuantity(TestData.Earbuds(), 1);

        Assert.Equal(2, cart.Items.Count);
        Assert.Equal(449m * 2 + 1999m, cart.Total);
    }

    [Fact]
    public void SetQuantity_OnExistingItem_ReplacesQuantity()
    {
        var cart = new Cart();
        var mug = TestData.Mug();

        cart.SetQuantity(mug, 1);
        cart.SetQuantity(mug, 3);

        var item = Assert.Single(cart.Items);
        Assert.Equal(3, item.Quantity);
    }

    [Fact]
    public void SetQuantity_ToZero_RemovesItem()
    {
        var cart = new Cart();
        var mug = TestData.Mug();

        cart.SetQuantity(mug, 2);
        cart.SetQuantity(mug, 0);

        Assert.True(cart.IsEmpty);
    }

    [Fact]
    public void SetQuantity_MoreThanStock_Throws()
    {
        var cart = new Cart();

        var error = Assert.Throws<DomainException>(() => cart.SetQuantity(TestData.Mug(stock: 2), 3));

        Assert.Contains("Only 2", error.Message);
        Assert.True(cart.IsEmpty);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(Cart.MaxQuantityPerItem + 1)]
    public void SetQuantity_OutOfRange_Throws(int quantity)
    {
        var cart = new Cart();

        Assert.Throws<DomainException>(() => cart.SetQuantity(TestData.Mug(stock: 50), quantity));
    }
}
