using System.Text.Json;
using FitSync.Api.Data;
using FitSync.Api.Domain.Entities.Account;
using FitSync.Api.Middleware;
using FitSync.Api.OpenApi;
using FitSync.Api.Services;
using FitSync.Api.Services.Account;
using FitSync.Api.Services.Health;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers().ConfigureApiBehaviorOptions(options =>
{
    // Unreadable input (for example a badly formatted date) also uses the contract error format.
    options.InvalidModelStateResponseFactory = context => new BadRequestObjectResult(new ApiError(
        400, "validation_failed", "Some fields are invalid.",
        context.ModelState
            .Where(entry => entry.Value!.Errors.Count > 0)
            .ToDictionary(
                entry => JsonNamingPolicy.CamelCase.ConvertName(entry.Key.Replace("$.", "")),
                _ => new[] { "The value is missing or has the wrong format." })));
});
builder.Services.AddDbContext<AppDbContext>(o => o.UseNpgsql(builder.Configuration.GetConnectionString("Default")));
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi(options => options.AddDocumentTransformer<BearerSecurityTransformer>());

builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton<IPasswordHasher<User>, PasswordHasher<User>>();
builder.Services.AddSingleton<KarachiCalendar>();
builder.Services.AddSingleton<TokenService>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<ProfileService>();
builder.Services.AddScoped<WaterService>();
builder.Services.AddScoped<SleepService>();
builder.Services.AddScoped<DashboardService>();

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
{
    options.MapInboundClaims = false; // keep the claim names "sub", "email" and "role" as they are
    options.TokenValidationParameters = TokenService.ValidationRules(builder.Configuration);
    options.Events = new JwtBearerEvents
    {
        OnChallenge = context =>
        {
            context.HandleResponse(); // replace the default empty 401
            return ErrorHandlingMiddleware.WriteAsync(context.HttpContext,
                context.AuthenticateFailure is SecurityTokenExpiredException
                    ? new ApiError(401, "token_expired", "Your session has expired. Please log in again.")
                    : new ApiError(401, "unauthorized", "Please log in first."));
        },
        OnForbidden = context => ErrorHandlingMiddleware.WriteAsync(context.HttpContext,
            new ApiError(403, "forbidden", "You are not allowed to do this."))
    };
});

var app = builder.Build();

// Configure the HTTP request pipeline.
app.UseMiddleware<ErrorHandlingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options => options.SwaggerEndpoint("/openapi/v1.json", "FitSync API v1"));
}

app.UseHttpsRedirection();

app.UseAuthentication(); // who are you?
app.UseAuthorization();  // are you allowed?

app.MapControllers();

app.Run();
