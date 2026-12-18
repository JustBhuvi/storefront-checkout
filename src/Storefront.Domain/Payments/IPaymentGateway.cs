namespace Storefront.Domain.Payments;

public interface IPaymentGateway
{
    string Name { get; }

    string? PublicKey { get; }

    Task<GatewayOrder> CreateOrderAsync(long amountInPaise, string currency, string receipt, CancellationToken cancellationToken = default);

    bool IsSignatureValid(string gatewayOrderId, string paymentId, string signature);
}
