using System.ComponentModel.DataAnnotations;

namespace LfgWt.Api.Models;

public class User {
    public Guid Id { get; set; } = Guid.NewGuid();

    [Required, MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public UserProfile? Profile { get; set; }
    public ICollection<Announcement> CreatedAnnouncements { get; set; } = new List<Announcement>();
    public ICollection<SquadMember> SquadMemberships { get; set; } = new List<SquadMember>();
}