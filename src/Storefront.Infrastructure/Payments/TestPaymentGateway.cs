using Storefront.Domain.Payments;

namespace Storefront.Infrastructure.Payments;

/// <summary>
/// Stand-in gateway for running the shop locally without Razorpay keys.
/// The browser "pays" by sending back <see cref="ApprovedSignature"/>.
/// </summary>
internal class TestPaymentGateway : IPaymentGateway
{
    public const string GatewayName = "test";
    public const string ApprovedSignature = "test_signature_approved";

    public string Name => GatewayName;

    public string? PublicKey => null;

    public Task<GatewayOrder> CreateOrderAsync(long amountInPaise, string currency, string receipt, CancellationToken cancellationToken = default)
    {
        var order = new GatewayOrder($"test_order_{Guid.NewGuid():N}", amountInPaise, currency);
        return Task.FromResult(order);
    }

    public bool IsSignatureValid(string gatewayOrderId, string paymentId, string signature) =>
        gatewayOrderId.StartsWith("test_order_", StringComparison.Ordinal) && signature == ApprovedSignature;
}
