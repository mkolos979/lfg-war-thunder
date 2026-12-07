using System.Security.Claims;
using LfgWt.Api.Data;
using LfgWt.Api.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LfgWt.Api.Controllers;

[ApiController]
[Route("api/users")]
public class UserController : ControllerBase {
    private readonly AppDbContext _db;

    public UserController(AppDbContext db) {
        _db = db;
    }

    // GET: api/users/me — pobranie profilu aktualnie zalogowanego gracza
    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UserProfileResponse>> GetMyProfile() {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var user = await _db.Users
            .Include(u => u.Profile)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user?.Profile == null) {
            return NotFound(new { message = "Nie znaleziono profilu użytkownika." });
        }

        return Ok(new UserProfileResponse {
            UserId = user.Id,
            Email = user.Email,
            Nickname = user.Profile.Nickname,
            DiscordTag = user.Profile.DiscordTag,
            LanguagesJson = user.Profile.LanguagesJson,
            HasMicrophone = user.Profile.HasMicrophone,
            KarmaScore = user.Profile.KarmaScore,
            VotesCount = user.Profile.VotesCount
        });
    }

    // PUT: api/users/me — aktualizacja danych profilu gracza
    [Authorize]
    [HttpPut("me")]
    public async Task<ActionResult<UserProfileResponse>> UpdateMyProfile([FromBody] UpdateProfileRequest request) {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var user = await _db.Users
            .Include(u => u.Profile)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user?.Profile == null) {
            return NotFound(new { message = "Nie znaleziono profilu użytkownika." });
        }

        user.Profile.Nickname = request.Nickname.Trim();
        user.Profile.DiscordTag = string.IsNullOrWhiteSpace(request.DiscordTag) ? null : request.DiscordTag.Trim();
        user.Profile.LanguagesJson = request.LanguagesJson.Trim();
        user.Profile.HasMicrophone = request.HasMicrophone;

        await _db.SaveChangesAsync();

        return Ok(new UserProfileResponse {
            UserId = user.Id,
            Email = user.Email,
            Nickname = user.Profile.Nickname,
            DiscordTag = user.Profile.DiscordTag,
            LanguagesJson = user.Profile.LanguagesJson,
            HasMicrophone = user.Profile.HasMicrophone,
            KarmaScore = user.Profile.KarmaScore,
            VotesCount = user.Profile.VotesCount
        });
    }
}