using FitSync.Api.Data;
using FitSync.Api.Domain.Entities.Health;
using FitSync.Api.Middleware;
using FitSync.Api.Services.Dtos;
using Microsoft.EntityFrameworkCore;

namespace FitSync.Api.Services.Health;

public class SleepService(AppDbContext db)
{
    private const int MaxDurationMin = 16 * 60; // UC-15 4.a

    public async Task<List<SleepLogDto>> ListAsync(Guid memberId) =>
        await db.SleepLogs
            .Where(s => s.MemberId == memberId)
            .OrderByDescending(s => s.NightDate)
            .Select(s => new SleepLogDto(s.Id, s.NightDate, s.Bedtime, s.WakeTime, s.DurationMin, s.Quality))
            .ToListAsync();

    public async Task<SleepLogDto> CreateAsync(Guid memberId, CreateSleepLogRequest request)
    {
        var log = Validate(memberId, request);

        if (await db.SleepLogs.AnyAsync(s => s.MemberId == memberId && s.NightDate == log.NightDate))
        {
            throw NightExists();
        }

        db.SleepLogs.Add(log);
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (AppDbContext.IsUniqueViolation(ex))
        {
            throw NightExists(); // "Save" was clicked twice quickly
        }

        return new SleepLogDto(log.Id, log.NightDate, log.Bedtime, log.WakeTime, log.DurationMin, log.Quality);
    }

    /// <summary>Minutes from bedtime to wake time. If waking is "earlier", the night crossed midnight, so add a day.</summary>
    public static int CalculateDurationMin(TimeOnly bedtime, TimeOnly wakeTime)
    {
        var duration = wakeTime.ToTimeSpan() - bedtime.ToTimeSpan();
        if (duration < TimeSpan.Zero) duration += TimeSpan.FromDays(1);
        return (int)duration.TotalMinutes;
    }

    private static SleepLog Validate(Guid memberId, CreateSleepLogRequest request)
    {
        var errors = new Dictionary<string, string[]>();
        var duration = 0;

        if (request.NightDate is null) errors["nightDate"] = ["Night date is required."];
        if (request.Bedtime is null) errors["bedtime"] = ["Bedtime is required."];
        if (request.WakeTime is null) errors["wakeTime"] = ["Wake time is required."];
        if (request.Quality is null or < 1 or > 5) errors["quality"] = ["Quality must be 1 to 5."];

        if (request.Bedtime is { } bedtime && request.WakeTime is { } wakeTime)
        {
            duration = CalculateDurationMin(bedtime, wakeTime);
            if (duration is <= 0 or > MaxDurationMin)
                errors["wakeTime"] = ["Wake time must be after bedtime, and sleep can be at most 16 hours."];
        }

        if (errors.Count > 0) throw ApiException.Validation(errors);

        return new SleepLog
        {
            Id = Guid.NewGuid(),
            MemberId = memberId,
            NightDate = request.NightDate!.Value,
            Bedtime = request.Bedtime!.Value,
            WakeTime = request.WakeTime!.Value,
            DurationMin = duration,
            Quality = request.Quality!.Value
        };
    }

    private static ApiException NightExists() =>
        new(409, "sleep_log_exists", "You already logged sleep for this night.");
}
