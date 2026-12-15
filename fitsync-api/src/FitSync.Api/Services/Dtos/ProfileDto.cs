namespace FitSync.Api.Services.Dtos;

public record ProfileDto(
    Guid Id,
    string FullName,
    string Email,
    string Role,
    decimal? HeightCm,
    decimal? CurrentWeightKg,
    int CalorieTarget,
    int WaterTargetGlasses,
    int StepTarget,
    DateTime CreatedAt);
