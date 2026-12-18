using Storefront.Domain.Entities;

namespace Storefront.Infrastructure.Persistence;

internal static class SeedData
{
    public static readonly Product[] Products =
    [
        new(1, "Stoneware Coffee Mug", "Hand-glazed 350 ml mug that keeps its colour through daily washes.", 449m, "/images/mug.svg", 40),
        new(2, "Cotton Tote Bag", "Heavy canvas tote with an inside pocket. Holds a laptop and a day's groceries.", 299m, "/images/tote.svg", 60),
        new(3, "Brass Diya Set", "Set of four polished brass diyas for festivals and everyday puja.", 899m, "/images/diya.svg", 25),
        new(4, "Dotted Notebook", "A5 notebook with 160 pages of 100 gsm paper and a lay-flat binding.", 249m, "/images/notebook.svg", 80),
        new(5, "Steel Water Bottle", "Double-walled 750 ml bottle. Cold for 24 hours, hot for 12.", 599m, "/images/bottle.svg", 50),
        new(6, "Succulent in Terracotta", "Low-maintenance succulent in a 4 inch terracotta pot.", 349m, "/images/plant.svg", 30),
        new(7, "Wireless Earbuds", "Bluetooth 5.3 earbuds with 30 hours of total playback and a USB-C case.", 1999m, "/images/earbuds.svg", 15),
        new(8, "Scented Soy Candle", "Sandalwood soy candle in a reusable glass jar, about 40 hours of burn time.", 549m, "/images/candle.svg", 0)
    ];
}
