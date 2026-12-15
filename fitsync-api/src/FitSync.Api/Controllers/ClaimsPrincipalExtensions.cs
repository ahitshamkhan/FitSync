using System.Security.Claims;
using Microsoft.IdentityModel.JsonWebTokens;

namespace FitSync.Api.Controllers;

public static class ClaimsPrincipalExtensions
{
    /// <summary>The logged-in user's id, read from the signed token and never from the request.</summary>
    public static Guid GetUserId(this ClaimsPrincipal user) =>
        Guid.Parse(user.FindFirstValue(JwtRegisteredClaimNames.Sub)!);
}
