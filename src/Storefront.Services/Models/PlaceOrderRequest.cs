using System.ComponentModel.DataAnnotations;

namespace Storefront.Services.Models;

public class PlaceOrderRequest
{
    [Required]
    public Guid CartId { get; init; }

    [Required, StringLength(100)]
    public string Name { get; init; } = string.Empty;

    [Required, EmailAddress, StringLength(200)]
    public string Email { get; init; } = string.Empty;

    [Required, RegularExpression(@"^[6-9]\d{9}$", ErrorMessage = "Enter a valid 10-digit mobile number.")]
    public string Phone { get; init; } = string.Empty;

    [Required, StringLength(200)]
    public string AddressLine { get; init; } = string.Empty;

    [Required, StringLength(80)]
    public string City { get; init; } = string.Empty;

    [Required, StringLength(80)]
    public string State { get; init; } = string.Empty;

    [Required, RegularExpression(@"^\d{6}$", ErrorMessage = "Enter a valid 6-digit PIN code.")]
    public string PostalCode { get; init; } = string.Empty;
}
