/*AuthController rejestruje nowych graczy w bazie danych, 
weryfikuje ich hasła podczas logowania i wydaje podpisany token JWT, 
dzięki czemu serwer zawsze wie, kto dokładnie wysyła żądanie.*/

using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using LfgWt.Api.Data;
using LfgWt.Api.DTOs;
using LfgWt.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace LfgWt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase {
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;

    public AuthController(AppDbContext db, IConfiguration config) {
        _db = db;
        _config = config;
    }

    // POST: api/auth/register — rejestracja nowego gracza i utworzenie profilu
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register([FromBody] RegisterRequest request) {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();

        // Sprawdzenie, czy podany adres e-mail jest już zajęty
        var emailExists = await _db.Users.AnyAsync(u => u.Email == normalizedEmail);
        if (emailExists) {
            return BadRequest(new { message = "Ten adres e-mail jest już zarejestrowany." });
        }

        var missingCriteria = GetMissingPasswordCriteria(request.Password);
        if (missingCriteria.Count > 0) {
            return BadRequest(new {
                message = $"Hasło jest zbyt słabe. Brakuje: {string.Join(", ", missingCriteria)}."
            });
        }

        // Utworzenie konta oraz powiązanego profilu gracza z domyślną Karmą 5.0
        var user = new User {
            Email = normalizedEmail,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Profile = new UserProfile {
                Nickname = request.Nickname.Trim(),
                DiscordTag = string.IsNullOrWhiteSpace(request.DiscordTag) ? null : request.DiscordTag.Trim(),
                KarmaScore = 5.0,
                VotesCount = 1
            }
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        var token = GenerateJwtToken(user);

        return Ok(new AuthResponse {
            Token = token,
            UserId = user.Id,
            Email = user.Email,
            Nickname = user.Profile.Nickname,
            DiscordTag = user.Profile.DiscordTag,
            KarmaScore = user.Profile.KarmaScore
        });

        
    }

    // POST: api/auth/login — weryfikacja danych i wydanie tokenu JWT
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest request) {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();

        // Pobranie użytkownika wraz z jego profilem z bazy danych
        var user = await _db.Users
            .Include(u => u.Profile)
            .FirstOrDefaultAsync(u => u.Email == normalizedEmail);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash)) {
            return Unauthorized(new { message = "Nieprawidłowy e-mail lub hasło." });
        }

        var token = GenerateJwtToken(user);

        return Ok(new AuthResponse {
            Token = token,
            UserId = user.Id,
            Email = user.Email,
            Nickname = user.Profile?.Nickname ?? "Gracz",
            DiscordTag = user.Profile?.DiscordTag,
            KarmaScore = user.Profile?.KarmaScore ?? 5.0
        });
    }

    // Metoda pomocnicza generująca podpisany token JWT dla użytkownika
    private string GenerateJwtToken(User user) {
        var jwtKey = _config["Jwt:Key"]!;
        var keyBytes = Encoding.UTF8.GetBytes(jwtKey);

        var claims = new List<Claim> {
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Email, user.Email)
        };

        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(keyBytes),
            SecurityAlgorithms.HmacSha256
        );

        var tokenDescriptor = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(tokenDescriptor);
    }
    private static List<string> GetMissingPasswordCriteria(string password) {
        const string specialChars = "!@#$%^&*()_-+=[]{};':\"\\|,.<>/?~`";
        var missing = new List<string>();

        if (password.Length < 8) {
            missing.Add("co najmniej 8 znaków");
        }
        if (!password.Any(c => c >= 'A' && c <= 'Z')) {
            missing.Add("wielkiej litery");
        }
        if (!password.Any(c => c >= 'a' && c <= 'z')) {
            missing.Add("małej litery");
        }
        if (!password.Any(c => c >= '0' && c <= '9')) {
            missing.Add("cyfry");
        }
        if (!password.Any(c => specialChars.Contains(c))) {
            missing.Add("znaku specjalnego");
        }

        return missing;
    }
}