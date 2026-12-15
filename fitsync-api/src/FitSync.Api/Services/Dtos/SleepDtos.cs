namespace FitSync.Api.Services.Dtos;

public record CreateSleepLogRequest(DateOnly? NightDate, TimeOnly? Bedtime, TimeOnly? WakeTime, int? Quality);

public record SleepLogDto(Guid Id, DateOnly NightDate, TimeOnly Bedtime, TimeOnly WakeTime, int DurationMin, int Quality);
