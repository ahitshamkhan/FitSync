using FitSync.Api.Services.Dtos;
using FitSync.Api.Services.Health;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FitSync.Api.Controllers;

[ApiController]
[Route("api/dashboard")]
[Authorize(Roles = "Member")]
public class DashboardController(DashboardService dashboard) : ControllerBase
{
    [HttpGet("member")]
    public async Task<ActionResult<MemberDashboardDto>> Member() => await dashboard.GetForMemberAsync(User.GetUserId());
}
