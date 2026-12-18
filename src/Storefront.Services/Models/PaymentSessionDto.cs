namespace Storefront.Services.Models;

public record PaymentSessionDto(
    string Gateway,
    string? Key,
    string GatewayOrderId,
    long Amount,
    string Currency,
    Guid OrderId,
    string CustomerName,
    string Email,
    string Phone);
