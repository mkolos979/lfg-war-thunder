using System.ComponentModel.DataAnnotations;

namespace LfgWt.Api.DTOs;

// Dane profilu gracza
public class UserProfileResponse {
    public Guid UserId { get; set; }
    public string Email { get; set; } = string.Empty;
    public string Nickname { get; set; } = string.Empty;
    public string? DiscordTag { get; set; }
    public string LanguagesJson { get; set; } = "[\"Polski\"]";
    public bool HasMicrophone { get; set; }
    public double KarmaScore { get; set; }
    public int VotesCount { get; set; }
}

// Żądanie aktualizacji profilu gracza
public class UpdateProfileRequest {
    [Required, MinLength(3), MaxLength(50)]
    public string Nickname { get; set; } = string.Empty;

    [MaxLength(60)]
    public string? DiscordTag { get; set; }

    [Required]
    public string LanguagesJson { get; set; } = "[\"Polski\"]";

    public bool HasMicrophone { get; set; } = true;
}