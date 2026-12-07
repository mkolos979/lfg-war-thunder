using System.ComponentModel.DataAnnotations;

namespace LfgWt.Api.Models;

public class UserProfile {
    [Key]
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;

    [Required, MaxLength(50)]
    public string Nickname { get; set; } = string.Empty;

    [MaxLength(60)]
    public string? DiscordTag { get; set; }

    // Зберігаємо список мов у форматі JSON-рядка, наприклад: ["Polski", "Angielski"]
    public string LanguagesJson { get; set; } = "[\"Polski\"]";

    public bool HasMicrophone { get; set; } = true;
    public double KarmaScore { get; set; } = 5.0;
    public int VotesCount { get; set; } = 1;
}