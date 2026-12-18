namespace Storefront.Domain.Payments;

public record GatewayOrder(string Id, long Amount, string Currency);
