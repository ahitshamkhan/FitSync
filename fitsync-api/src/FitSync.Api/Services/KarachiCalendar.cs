namespace FitSync.Api.Services;

/// <summary>Times are stored in UTC, but "today" means the date in Pakistan.</summary>
public class KarachiCalendar(TimeProvider clock)
{
    private static readonly TimeZoneInfo Karachi = TimeZoneInfo.FindSystemTimeZoneById("Asia/Karachi");

    public DateOnly Today => DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(clock.GetUtcNow(), Karachi).DateTime);
}
