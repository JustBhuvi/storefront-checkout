using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Serialization;
using Microsoft.Extensions.Options;
using Storefront.Domain.Payments;

namespace Storefront.Infrastructure.Payments;

// Docs: https://razorpay.com/docs/payments/server-integration/
internal class RazorpayGateway(HttpClient httpClient, IOptions<PaymentOptions> options) : IPaymentGateway
{
    public const string GatewayName = "razorpay";

    private readonly RazorpayOptions _options = options.Value.Razorpay;

    public string Name => GatewayName;

    public string? PublicKey => _options.KeyId;

    public async Task<GatewayOrder> CreateOrderAsync(long amountInPaise, string currency, string receipt, CancellationToken cancellationToken = default)
    {
        var request = new CreateOrderRequest(amountInPaise, currency, receipt);

        using var response = await httpClient.PostAsJsonAsync("v1/orders", request, cancellationToken);
        response.EnsureSuccessStatusCode();

        var order = await response.Content.ReadFromJsonAsync<CreateOrderResponse>(cancellationToken)
            ?? throw new InvalidOperationException("Razorpay returned an empty order response.");

        return new GatewayOrder(order.Id, order.Amount, order.Currency);
    }

    public bool IsSignatureValid(string gatewayOrderId, string paymentId, string signature) =>
        Signatures.Matches($"{gatewayOrderId}|{paymentId}", signature, _options.KeySecret);

    private record CreateOrderRequest(
        [property: JsonPropertyName("amount")] long Amount,
        [property: JsonPropertyName("currency")] string Currency,
        [property: JsonPropertyName("receipt")] string Receipt);

    private record CreateOrderResponse(
        [property: JsonPropertyName("id")] string Id,
        [property: JsonPropertyName("amount")] long Amount,
        [property: JsonPropertyName("currency")] string Currency);
}

internal static class Signatures
{
    public static string Compute(string payload, string secret)
    {
        var hash = HMACSHA256.HashData(Encoding.UTF8.GetBytes(secret), Encoding.UTF8.GetBytes(payload));
        return Convert.ToHexStringLower(hash);
    }

    public static bool Matches(string payload, string signature, string secret)
    {
        var expected = Encoding.UTF8.GetBytes(Compute(payload, secret));
        var actual = Encoding.UTF8.GetBytes(signature);

        return CryptographicOperations.FixedTimeEquals(expected, actual);
    }
}
