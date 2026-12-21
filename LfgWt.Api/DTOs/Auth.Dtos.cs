using System.ComponentModel.DataAnnotations;

namespace LfgWt.Api.DTOs;

// Dane wymagane podczas rejestracji nowego użytkownika
public class RegisterRequest {
    [Required, EmailAddress, MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Hasło jest wymagane.")]
    [MinLength(8, ErrorMessage = "Hasło musi składać się z co najmniej 8 znaków.")]
    [MaxLength(100, ErrorMessage = "Hasło może mieć maksymalnie 100 znaków.")]
    public string Password { get; set; } = string.Empty;

    [Required, MinLength(3), MaxLength(50)]
    public string Nickname { get; set; } = string.Empty;

    [MaxLength(60)]
    public string? DiscordTag { get; set; }
}

// Dane wymagane podczas logowania
public class LoginRequest {
    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string Password { get; set; } = string.Empty;
}

// Odpowiedź serwera po udanym logowaniu lub rejestracji
public class AuthResponse {
    public string Token { get; set; } = string.Empty;
    public Guid UserId { get; set; }
    public string Email { get; set; } = string.Empty;
    public string Nickname { get; set; } = string.Empty;
    public string? DiscordTag { get; set; }
    public double KarmaScore { get; set; }
}