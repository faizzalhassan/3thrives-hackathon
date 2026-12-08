using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using SmartFinance.Api.Security;
using SmartFinance.Api.Settings;
using SmartFinance.Core.Interfaces;
using SmartFinance.Core.Security;
using SmartFinance.Core.Services;

namespace SmartFinance.Api.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddApplicationServices(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddOptions<JwtSettings>()
            .Bind(configuration.GetSection(JwtSettings.SectionName))
            .Validate(s => Encoding.UTF8.GetByteCount(s.SecretKey) >= 32,
                "JWT secret must be at least 32 bytes.")
            .Validate(s => !string.IsNullOrWhiteSpace(s.Issuer),
                "JWT issuer is required.")
            .Validate(s => !string.IsNullOrWhiteSpace(s.Audience),
                "JWT audience is required.")
            .Validate(s => s.ExpirationMinutes > 0,
                "JWT expiration must be positive.")
            .ValidateOnStart();

        var jwt = configuration.GetSection(JwtSettings.SectionName)
            .Get<JwtSettings>()
            ?? throw new InvalidOperationException("JWT settings are missing.");

        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidIssuer = jwt.Issuer,
                    ValidateAudience = true,
                    ValidAudience = jwt.Audience,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(
                        Encoding.UTF8.GetBytes(jwt.SecretKey)),
                    ClockSkew = TimeSpan.FromSeconds(30)
                };
            });

        services.AddAuthorization();

        services.AddSingleton<PasswordHasherService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IJwtTokenService, JwtTokenService>();

        return services;
    }
}
