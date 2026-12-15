namespace FitSync.Api.Domain.Entities.Health;

/// <summary>One row per member per night.</summary>
public class SleepLog
{
    public Guid Id { get; set; }
    public Guid MemberId { get; set; }
    public DateOnly NightDate { get; set; }
    public TimeOnly Bedtime { get; set; }
    public TimeOnly WakeTime { get; set; }
    public int DurationMin { get; set; } // calculated by SleepService
    public int Quality { get; set; }     // 1 to 5
}
