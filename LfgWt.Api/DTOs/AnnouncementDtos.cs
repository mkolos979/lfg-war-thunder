using System.ComponentModel.DataAnnotations;

namespace LfgWt.Api.DTOs;

// Dane wymagane do utworzenia nowego ogłoszenia LFG
public class CreateAnnouncementRequest {
    [Required, MaxLength(120)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(40)]
    public string GameMode { get; set; } = string.Empty;

    [Required, MaxLength(40)]
    public string Nation { get; set; } = string.Empty;

    [Range(1.0, 14.0)]
    public double BrMin { get; set; }

    [Range(1.0, 14.0)]
    public double BrMax { get; set; }

    public bool MicRequired { get; set; } = true;

    [Range(2, 4)]
    public int MaxPlayers { get; set; } = 4;

    [MaxLength(1000)]
    public string? Description { get; set; }
}

// Dane członka oddziału zwracane na frontend
public class SquadMemberDto {
    public Guid UserId { get; set; }
    public string Nickname { get; set; } = string.Empty;
    public string? DiscordTag { get; set; }
    public double KarmaScore { get; set; }
    public int VotesCount { get; set; }
    public DateTime JoinedAt { get; set; }
}

// Pełny model ogłoszenia zwracany w odpowiedzi API
public class AnnouncementResponse {
    public Guid Id { get; set; }
    public Guid AuthorId { get; set; }
    public string AuthorNickname { get; set; } = string.Empty;
    public double AuthorKarma { get; set; }
    public string Title { get; set; } = string.Empty;
    public string GameMode { get; set; } = string.Empty;
    public string Nation { get; set; } = string.Empty;
    public double BrMin { get; set; }
    public double BrMax { get; set; }
    public bool MicRequired { get; set; }
    public int MaxPlayers { get; set; }
    public string Description { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public string? DiscordInviteUrl { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<SquadMemberDto> Members { get; set; } = new();
}

// Pojedyncza ocena gracza po zakończeniu sesji (3 kryteria Karmy)
public class PlayerRatingItem {
    [Required]
    public Guid TargetUserId { get; set; }

    [Range(1, 5)]
    public int Communication { get; set; }

    [Range(1, 5)]
    public int Teamwork { get; set; }

    [Range(1, 5)]
    public int Skill { get; set; }
}

// Żądanie przesłania ocen Karmy dla członków oddziału
public class SubmitReviewsRequest {
    [Required]
    public List<PlayerRatingItem> Reviews { get; set; } = new();
}

public class PendingReviewResponse {
    public Guid AnnouncementId { get; set; }
    public string AnnouncementTitle { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public List<SquadMemberDto> Targets { get; set; } = new();
}