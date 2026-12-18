using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Storefront.Domain.Entities;

namespace Storefront.Infrastructure.Persistence.Configurations;

internal class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.Property(o => o.Id).ValueGeneratedNever();
        builder.Property(o => o.Status).HasConversion<string>().HasMaxLength(20);
        builder.Property(o => o.Total).HasPrecision(12, 2);
        builder.Property(o => o.Currency).HasMaxLength(3).IsFixedLength();
        builder.Property(o => o.PaymentOrderId).HasMaxLength(64);
        builder.Property(o => o.PaymentId).HasMaxLength(64);

        builder.HasIndex(o => o.PaymentOrderId);

        builder.ComplexProperty(o => o.Customer, customer =>
        {
            customer.Property(c => c.Name).HasColumnName("CustomerName").HasMaxLength(100);
            customer.Property(c => c.Email).HasColumnName("CustomerEmail").HasMaxLength(200);
            customer.Property(c => c.Phone).HasColumnName("CustomerPhone").HasMaxLength(15);
        });

        builder.ComplexProperty(o => o.ShippingAddress, address =>
        {
            address.Property(a => a.Line1).HasColumnName("AddressLine").HasMaxLength(200);
            address.Property(a => a.City).HasColumnName("City").HasMaxLength(80);
            address.Property(a => a.State).HasColumnName("State").HasMaxLength(80);
            address.Property(a => a.PostalCode).HasColumnName("PostalCode").HasMaxLength(6);
        });

        builder.HasMany(o => o.Items)
            .WithOne()
            .HasForeignKey("OrderId")
            .OnDelete(DeleteBehavior.Cascade);

        builder.Navigation(o => o.Items).HasField("_items");
    }
}

internal class OrderItemConfiguration : IEntityTypeConfiguration<OrderItem>
{
    public void Configure(EntityTypeBuilder<OrderItem> builder)
    {
        builder.Property(i => i.ProductName).HasMaxLength(100);
        builder.Property(i => i.UnitPrice).HasPrecision(10, 2);
        builder.Ignore(i => i.LineTotal);
    }
}
