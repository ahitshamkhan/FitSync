using FitSync.Api.Services.Account;
using FitSync.Api.Services.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FitSync.Api.Controllers;

[ApiController]
[Route("api/users")]
[Authorize]
public class UsersController(ProfileService profiles) : ControllerBase
{
    [HttpGet("me")]
    public async Task<ActionResult<ProfileDto>> Me() => await profiles.GetAsync(User.GetUserId());
}
