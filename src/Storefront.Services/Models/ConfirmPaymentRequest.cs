using System.ComponentModel.DataAnnotations;

namespace Storefront.Services.Models;

public class ConfirmPaymentRequest
{
    [Required]
    public string GatewayOrderId { get; init; } = string.Empty;

    [Required]
    public string PaymentId { get; init; } = string.Empty;

    [Required]
    public string Signature { get; init; } = string.Empty;
}
