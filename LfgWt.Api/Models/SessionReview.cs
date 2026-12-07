using System.ComponentModel.DataAnnotations;

namespace LfgWt.Api.Models;

public class SessionReview {
    public Guid Id { get; set; } = Guid.NewGuid();

    [Required, MaxLength(120)]
    public string AnnouncementTitle { get; set; } = string.Empty;

    public Guid ReviewerId { get; set; }
    public User Reviewer { get; set; } = null!;

    public Guid TargetUserId { get; set; }
    public User TargetUser { get; set; } = null!;

    public bool IsCompleted { get; set; } = false;
    public double? AverageScore { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}