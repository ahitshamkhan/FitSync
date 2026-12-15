using System.Text;
using FitSync.Api.Domain.Entities.Account;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace FitSync.Api.Services.Account;

/// <summary>Creates access tokens, and defines the rules used to check them.</summary>
public class TokenService(IConfiguration config, TimeProvider clock)
{
    private const string Issuer = "FitSync";
    private const string RoleClaim = "role";

    public string CreateAccessToken(User user)
    {
        var now = clock.GetUtcNow().UtcDateTime;

        // TODO T-011: also issue a 7-day refresh token in the fs_refresh cookie.
        return new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = Issuer,
            Audience = Issuer,
            IssuedAt = now,
            NotBefore = now,
            Expires = now.AddMinutes(15),
            Claims = new Dictionary<string, object>
            {
                [JwtRegisteredClaimNames.Sub] = user.Id.ToString(),
                [JwtRegisteredClaimNames.Email] = user.Email,
                [RoleClaim] = user.Role
            },
            SigningCredentials = new SigningCredentials(SigningKey(config), SecurityAlgorithms.HmacSha256)
        });
    }

    public static TokenValidationParameters ValidationRules(IConfiguration config) => new()
    {
        ValidIssuer = Issuer,
        ValidAudience = Issuer,
        IssuerSigningKey = SigningKey(config),
        RoleClaimType = RoleClaim, // lets [Authorize(Roles = "Member")] read our "role" claim
        ClockSkew = TimeSpan.Zero  // the default adds 5 extra minutes
    };

    private static SymmetricSecurityKey SigningKey(IConfiguration config) =>
        new(Encoding.UTF8.GetBytes(config["Jwt:Key"]
            ?? throw new InvalidOperationException("Jwt:Key is missing. Set it with dotnet user-secrets.")));
}
