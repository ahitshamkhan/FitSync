namespace FitSync.Api.Domain.Entities.Health;

/// <summary>One row per member per day.</summary>
public class WaterLog
{
    public Guid Id { get; set; }
    public Guid MemberId { get; set; }
    public DateOnly Date { get; set; } // the day in Asia/Karachi
    public int Glasses { get; set; }
}
