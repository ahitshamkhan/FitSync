namespace FitSync.Api.Domain.Entities.Account;

public class User
{
    public Guid Id { get; set; }
    public required string FullName { get; set; }
    public required string Email { get; set; } // always stored lowercase
    public string PasswordHash { get; set; } = "";
    public string Role { get; set; } = "Member";
    public decimal? HeightCm { get; set; }
    public decimal? CurrentWeightKg { get; set; }
    public int CalorieTarget { get; set; } = 2000;
    public int WaterTargetGlasses { get; set; } = 8;
    public int StepTarget { get; set; } = 10000;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } // UTC
}
