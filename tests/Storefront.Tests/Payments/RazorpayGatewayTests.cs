using Microsoft.Extensions.Options;
using Storefront.Infrastructure.Payments;

namespace Storefront.Tests.Payments;

public class RazorpayGatewayTests
{
    private const string Secret = "test_secret";

    private readonly RazorpayGateway _gateway = new(
        new HttpClient(),
        Options.Create(new PaymentOptions { Razorpay = new RazorpayOptions { KeyId = "rzp_test_key", KeySecret = Secret } }));

    [Fact]
    public void IsSignatureValid_AcceptsSignatureMadeWithSecret()
    {
        var signature = Signatures.Compute("order_abc|pay_123", Secret);

        Assert.True(_gateway.IsSignatureValid("order_abc", "pay_123", signature));
    }

    [Fact]
    public void IsSignatureValid_RejectsSignatureForAnotherPayment()
    {
        var signature = Signatures.Compute("order_abc|pay_123", Secret);

        Assert.False(_gateway.IsSignatureValid("order_abc", "pay_999", signature));
    }

    [Fact]
    public void IsSignatureValid_RejectsSignatureMadeWithWrongSecret()
    {
        var signature = Signatures.Compute("order_abc|pay_123", "someone_else");

        Assert.False(_gateway.IsSignatureValid("order_abc", "pay_123", signature));
    }

    [Fact]
    public void Compute_MatchesOpenSslOutput()
    {
        // echo -n "order_abc|pay_123" | openssl dgst -sha256 -hmac "test_secret"
        const string expected = "2ae265b7794ea1d60d2bfbcb6be50d9e059bce607577aeaf83c1297090a8dfc7";

        Assert.Equal(expected, Signatures.Compute("order_abc|pay_123", Secret));
    }
}
