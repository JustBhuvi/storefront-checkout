namespace Storefront.Infrastructure.Payments;

public class PaymentOptions
{
    public const string SectionName = "Payments";

    public string Gateway { get; set; } = TestPaymentGateway.GatewayName;

    public RazorpayOptions Razorpay { get; set; } = new();
}

public class RazorpayOptions
{
    public string BaseUrl { get; set; } = "https://api.razorpay.com/";
    public string KeyId { get; set; } = string.Empty;
    public string KeySecret { get; set; } = string.Empty;
}
