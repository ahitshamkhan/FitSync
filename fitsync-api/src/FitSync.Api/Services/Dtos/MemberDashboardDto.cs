namespace FitSync.Api.Services.Dtos;

public record MemberDashboardDto(
    DateOnly Date,
    DashboardWater Water,
    DashboardCalories Calories,
    DashboardSteps Steps,
    DashboardSleep? LastSleep);

public record DashboardWater(int Glasses, int TargetGlasses);
public record DashboardCalories(int Eaten, int Target);
public record DashboardSteps(int Today, int Target);
public record DashboardSleep(DateOnly NightDate, int DurationMin, int Quality);
