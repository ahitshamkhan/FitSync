using System.ComponentModel.DataAnnotations;
using FitSync.Api.Data;
using FitSync.Api.Domain.Entities.Account;
using FitSync.Api.Middleware;
using FitSync.Api.Services.Dtos;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace FitSync.Api.Services.Account;

// TODO T-011: refresh tokens, logout, lockout after 5 failed logins, and the T-010/T-011 tests.
public class AuthService(AppDbContext db, IPasswordHasher<User> hasher, TokenService tokens, TimeProvider clock)
{
    public async Task<AuthResponse> RegisterAsync(RegisterRequest request)
    {
        var fullName = request.FullName?.Trim() ?? "";
        var email = NormalizeEmail(request.Email);
        var password = request.Password ?? "";
        Validate(fullName, email, password, request.AcceptTerms);

        if (await db.Users.AnyAsync(u => u.Email == email))
        {
            throw EmailTaken();
        }

        var user = new User
        {
            Id = Guid.NewGuid(),
            FullName = fullName,
            Email = email,
            Role = "Member", // BR-01: never taken from the request
            HeightCm = request.HeightCm,
            CurrentWeightKg = request.CurrentWeightKg,
            CreatedAt = clock.GetUtcNow().UtcDateTime
        };
        user.PasswordHash = hasher.HashPassword(user, password);
        db.Users.Add(user);

        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (AppDbContext.IsUniqueViolation(ex))
        {
            throw EmailTaken(); // two requests registered the same email at the same moment
        }

        return ToResponse(user);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request)
    {
        var email = NormalizeEmail(request.Email);
        var user = await db.Users.SingleOrDefaultAsync(u => u.Email == email);

        // Same answer for both cases, so nobody can find out which emails exist.
        if (user is null ||
            hasher.VerifyHashedPassword(user, user.PasswordHash, request.Password ?? "") == PasswordVerificationResult.Failed)
        {
            throw new ApiException(401, "invalid_credentials", "Email or password is incorrect.");
        }

        if (!user.IsActive)
        {
            throw new ApiException(403, "account_inactive", "This account is not active. Please contact the gym.");
        }

        return ToResponse(user);
    }

    private static void Validate(string fullName, string email, string password, bool acceptTerms)
    {
        var errors = new Dictionary<string, string[]>();

        if (fullName.Length is < 2 or > 100)
            errors["fullName"] = ["Full name must be 2 to 100 characters."];
        if (email.Length > 254 || !new EmailAddressAttribute().IsValid(email))
            errors["email"] = ["Enter a valid email address."];
        if (password.Length < 8 || !password.Any(char.IsLetter) || !password.Any(char.IsDigit))
            errors["password"] = ["Password must be at least 8 characters with at least one letter and one number."];
        if (!acceptTerms)
            errors["acceptTerms"] = ["You must accept the terms."];

        if (errors.Count > 0) throw ApiException.Validation(errors);
    }

    private static string NormalizeEmail(string? email) => (email ?? "").Trim().ToLowerInvariant();

    private static ApiException EmailTaken() =>
        new(409, "email_taken", "An account with this email already exists.");

    private AuthResponse ToResponse(User user) => new(
        tokens.CreateAccessToken(user),
        // Onboarding (PUT /api/users/me/targets) is not built yet, so this is always false.
        new AuthUser(user.Id, user.FullName, user.Email, user.Role, Onboarded: false));
}
