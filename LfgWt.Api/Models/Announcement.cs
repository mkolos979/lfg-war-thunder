using System.ComponentModel.DataAnnotations;

namespace LfgWt.Api.Models;

public class Announcement {
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid AuthorId { get; set; }
    public User Author { get; set; } = null!;

    [Required, MaxLength(120)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(40)]
    public string GameMode { get; set; } = string.Empty;

    [Required, MaxLength(40)]
    public string Nation { get; set; } = string.Empty;

    public double BrMin { get; set; }
    public double BrMax { get; set; }
    public bool MicRequired { get; set; }
    public int MaxPlayers { get; set; } = 4;

    [MaxLength(1000)]
    public string Description { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [MaxLength(64)]
    public string? DiscordChannelId { get; set; }

    [MaxLength(128)]
    public string? DiscordInviteUrl { get; set; }

    public ICollection<SquadMember> Members { get; set; } = new List<SquadMember>();
}