using FitSync.Api.Services.Dtos;
using FitSync.Api.Services.Health;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FitSync.Api.Controllers;

[ApiController]
[Route("api/water-logs")]
[Authorize(Roles = "Member")]
public class WaterLogsController(WaterService water) : ControllerBase
{
    [HttpGet("today")]
    public async Task<ActionResult<WaterTodayDto>> Today() => await water.GetTodayAsync(User.GetUserId());

    [HttpPost("today/increment")]
    public async Task<ActionResult<WaterTodayDto>> Increment() => await water.IncrementTodayAsync(User.GetUserId());
}
