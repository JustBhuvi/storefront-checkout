using Microsoft.EntityFrameworkCore;
using Storefront.Errors;
using Storefront.Infrastructure;
using Storefront.Infrastructure.Persistence;
using Storefront.Services;

const string WebAppCorsPolicy = "web-app";

var builder = WebApplication.CreateBuilder(args);

builder.Services
    .AddServices()
    .AddInfrastructure(builder.Configuration);

builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<ApiExceptionHandler>();
builder.Services.AddOpenApi();

builder.Services.AddCors(options =>
{
    var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
    options.AddPolicy(WebAppCorsPolicy, policy => policy
        .WithOrigins(allowedOrigins)
        .AllowAnyHeader()
        .AllowAnyMethod());
});

var app = builder.Build();

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();

    await using var scope = app.Services.CreateAsyncScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<StoreDbContext>();
    await dbContext.Database.MigrateAsync();
}

app.UseCors(WebAppCorsPolicy);
app.MapControllers();

app.Run();
