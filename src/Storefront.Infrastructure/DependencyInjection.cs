using System.Net.Http.Headers;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Storefront.Domain.Payments;
using Storefront.Domain.Repositories;
using Storefront.Infrastructure.Payments;
using Storefront.Infrastructure.Persistence;
using Storefront.Infrastructure.Repositories;

namespace Storefront.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("Store")
            ?? throw new InvalidOperationException("Connection string 'Store' is missing.");

        services.AddDbContext<StoreDbContext>(options => options.UseSqlServer(connectionString));
        services.AddScoped<IUnitOfWork>(provider => provider.GetRequiredService<StoreDbContext>());

        services.AddScoped<IProductRepository, ProductRepository>();
        services.AddScoped<ICartRepository, CartRepository>();
        services.AddScoped<IOrderRepository, OrderRepository>();

        services.AddPaymentGateway(configuration);

        return services;
    }

    private static void AddPaymentGateway(this IServiceCollection services, IConfiguration configuration)
    {
        var section = configuration.GetSection(PaymentOptions.SectionName);
        services.Configure<PaymentOptions>(section);

        var gateway = section.Get<PaymentOptions>()?.Gateway ?? TestPaymentGateway.GatewayName;

        if (string.Equals(gateway, RazorpayGateway.GatewayName, StringComparison.OrdinalIgnoreCase))
        {
            services.AddHttpClient<IPaymentGateway, RazorpayGateway>((provider, client) =>
            {
                var razorpay = provider.GetRequiredService<IOptions<PaymentOptions>>().Value.Razorpay;
                var credentials = Convert.ToBase64String(Encoding.ASCII.GetBytes($"{razorpay.KeyId}:{razorpay.KeySecret}"));

                client.BaseAddress = new Uri(razorpay.BaseUrl);
                client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Basic", credentials);
            });
        }
        else
        {
            services.AddSingleton<IPaymentGateway, TestPaymentGateway>();
        }
    }
}
