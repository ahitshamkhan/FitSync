namespace FitSync.Api.Services.Dtos;

// Text fields are nullable so AuthService can report every missing field in one response.
public record RegisterRequest(
    string? FullName,
    string? Email,
    string? Password,
    DateOnly? DateOfBirth,
    string? Gender,
    decimal? HeightCm,
    decimal? CurrentWeightKg,
    bool AcceptTerms);

public record LoginRequest(string? Email, string? Password);

public record AuthUser(Guid Id, string FullName, string Email, string Role, bool Onboarded);

public record AuthResponse(string AccessToken, AuthUser User);
