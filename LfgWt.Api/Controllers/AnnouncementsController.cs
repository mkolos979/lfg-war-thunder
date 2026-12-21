using System.Globalization;
using System.Security.Claims;
using LfgWt.Api.Data;
using LfgWt.Api.DTOs;
using LfgWt.Api.Models;
using LfgWt.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LfgWt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AnnouncementsController : ControllerBase {
    private readonly AppDbContext _db;
    private readonly DiscordService _discord;

    public AnnouncementsController(AppDbContext db, DiscordService discord) {
        _db = db;
        _discord = discord;
    }

    // Pobiera ID zalogowanego użytkownika z tokenu JWT
    private Guid GetCurrentUserId() {
        var claim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.Parse(claim!);
    }

    // GET: api/announcements — lista aktywnych ogłoszeń z opcjonalnym filtrowaniem
    [HttpGet]
    public async Task<ActionResult<List<AnnouncementResponse>>> GetAll(
        [FromQuery] string? gameMode,
        [FromQuery] string? nation,
        [FromQuery] double? br) {
        var query = _db.Announcements
            .Include(a => a.Author).ThenInclude(u => u.Profile)
            .Include(a => a.Members).ThenInclude(m => m.User).ThenInclude(u => u.Profile)
            .Where(a => a.IsActive)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(gameMode)) {
            query = query.Where(a => a.GameMode == gameMode);
        }
        if (!string.IsNullOrWhiteSpace(nation)) {
            query = query.Where(a => a.Nation == nation);
        }
        if (br.HasValue) {
            query = query.Where(a => a.BrMin <= br.Value && a.BrMax >= br.Value);
        }

        var announcements = await query
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();

        return Ok(announcements.Select(MapToResponse).ToList());
    }

    [Authorize]
[HttpGet("pending-reviews")]
public async Task<ActionResult<List<PendingReviewResponse>>> GetPendingReviews() {
    var userId = GetCurrentUserId();

    var finishedSessions = await _db.Announcements
        .Include(a => a.Members)
            .ThenInclude(m => m.User)
                .ThenInclude(u => u.Profile)
        .Where(a =>
            !a.IsActive &&
            a.DiscordInviteUrl != null &&
            a.DiscordInviteUrl != "" &&
            a.Members.Any(m => m.UserId == userId))
        .OrderByDescending(a => a.CreatedAt)
        .ToListAsync();

    var myReviews = await _db.SessionReviews
        .Where(r => r.ReviewerId == userId && r.IsCompleted)
        .ToListAsync();

    var result = new List<PendingReviewResponse>();

    foreach (var session in finishedSessions) {
        var targets = session.Members
            .Where(m => m.UserId != userId)
            .Where(m => !myReviews.Any(r =>
                r.AnnouncementTitle == session.Title &&
                r.TargetUserId == m.UserId &&
                r.CreatedAt >= session.CreatedAt))
            .Select(m => new SquadMemberDto {
                UserId = m.UserId,
                Nickname = m.User.Profile?.Nickname ?? "Gracz",
                DiscordTag = m.User.Profile?.DiscordTag,
                KarmaScore = m.User.Profile?.KarmaScore ?? 5.0,
                VotesCount = m.User.Profile?.VotesCount ?? 1,
                JoinedAt = m.JoinedAt
            })
            .ToList();

        if (targets.Count > 0) {
            result.Add(new PendingReviewResponse {
                AnnouncementId = session.Id,
                AnnouncementTitle = session.Title,
                CreatedAt = session.CreatedAt,
                Targets = targets
            });
        }
    }

    return Ok(result);
}

    // POST: api/announcements — utworzenie nowego ogłoszenia (limit: 1 aktywne na gracza)
    [Authorize]
    [HttpPost]
    public async Task<ActionResult<AnnouncementResponse>> Create([FromBody] CreateAnnouncementRequest request) {
        var userId = GetCurrentUserId();

        // Sprawdzenie, czy gracz nie ma już aktywnego ogłoszenia lub nie jest w innym oddziale
        var hasActive = await _db.Announcements
            .AnyAsync(a => a.IsActive &&
                (a.AuthorId == userId || a.Members.Any(m => m.UserId == userId)));

        if (hasActive) {
            return BadRequest(new { message = "Masz już aktywne ogłoszenie lub należysz do innego oddziału." });
        }

        var announcement = new Announcement {
            AuthorId = userId,
            Title = request.Title.Trim(),
            GameMode = request.GameMode.Trim(),
            Nation = request.Nation.Trim(),
            BrMin = Math.Min(request.BrMin, request.BrMax),
            BrMax = Math.Max(request.BrMin, request.BrMax),
            MicRequired = request.MicRequired,
            MaxPlayers = request.MaxPlayers,
            Description = request.Description?.Trim() ?? string.Empty,
            IsActive = true,
            Members = new List<SquadMember> {
                new() { UserId = userId }
            }
        };

        _db.Announcements.Add(announcement);
        await _db.SaveChangesAsync();

        var created = await LoadAnnouncementWithDetails(announcement.Id);
        return Ok(MapToResponse(created!));
    }

    // POST: api/announcements/{id}/join — dołączenie gracza do oddziału
    [Authorize]
    [HttpPost("{id:guid}/join")]
    public async Task<ActionResult<AnnouncementResponse>> Join(Guid id) {
        var userId = GetCurrentUserId();

        var alreadyInSquad = await _db.Announcements
            .AnyAsync(a => a.IsActive &&
                (a.AuthorId == userId || a.Members.Any(m => m.UserId == userId)));

        if (alreadyInSquad) {
            return BadRequest(new { message = "Należysz już do aktywnego oddziału." });
        }

        var announcement = await LoadAnnouncementWithDetails(id);
        if (announcement == null || !announcement.IsActive) {
            return NotFound(new { message = "Ogłoszenie nie istnieje lub zostało zakończone." });
        }

        if (announcement.Members.Count >= announcement.MaxPlayers) {
            return BadRequest(new { message = "Oddział jest już pełny." });
        }

        _db.SquadMembers.Add(new SquadMember {
            AnnouncementId = id,
            UserId = userId
        });

        await _db.SaveChangesAsync();

        var updated = await LoadAnnouncementWithDetails(id);
        return Ok(MapToResponse(updated!));
    }

    // POST: api/announcements/{id}/leave — opuszczenie lub usunięcie ogłoszenia
    [Authorize]
    [HttpPost("{id:guid}/leave")]
    public async Task<IActionResult> Leave(Guid id) {
        var userId = GetCurrentUserId();
        var announcement = await LoadAnnouncementWithDetails(id);

        if (announcement == null) {
            return NotFound(new { message = "Ogłoszenie nie istnieje." });
        }

        // Jeśli wychodzi dowódca — usuwamy kanał Discord (jeśli istnieje) i zamykamy ogłoszenie
        if (announcement.AuthorId == userId) {
            if (!string.IsNullOrWhiteSpace(announcement.DiscordChannelId)) {
                await _discord.DeleteVoiceRoomAsync(announcement.DiscordChannelId);
            }
            _db.Announcements.Remove(announcement);
            await _db.SaveChangesAsync();
            return Ok(new { message = "Ogłoszenie zostało usunięte." });
        }

        var member = announcement.Members.FirstOrDefault(m => m.UserId == userId);
        if (member == null) {
            return BadRequest(new { message = "Nie należysz do tego oddziału." });
        }

        _db.SquadMembers.Remove(member);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Opuszczono oddział." });
    }

    // POST: api/announcements/{id}/start — start sesji i utworzenie pokoju głosowego Discord
    [Authorize]
    [HttpPost("{id:guid}/start")]
    public async Task<ActionResult<AnnouncementResponse>> StartSession(Guid id) {
        var userId = GetCurrentUserId();
        var announcement = await LoadAnnouncementWithDetails(id);

        if (announcement == null) {
            return NotFound(new { message = "Ogłoszenie nie istnieje." });
        }

        if (announcement.AuthorId != userId) {
            return Forbid();
        }

        if (!announcement.IsActive || !string.IsNullOrWhiteSpace(announcement.DiscordChannelId)) {
            return BadRequest(new { message = "Sesja została już rozpoczęta lub zakończona." });
        }

        var authorName = announcement.Author.Profile?.Nickname ?? "Oddzial";
        var brRange = string.Format(CultureInfo.InvariantCulture, "{0:0.0}-{1:0.0}", announcement.BrMin, announcement.BrMax);
        var roomName = $"WT [{brRange}] {authorName}";

        var discordRoom = await _discord.CreateVoiceRoomAsync(roomName, announcement.MaxPlayers);

        announcement.DiscordChannelId = discordRoom.ChannelId;
        announcement.DiscordInviteUrl = discordRoom.InviteUrl;

        await _db.SaveChangesAsync();

        return Ok(MapToResponse(announcement));
    }

    // POST: api/announcements/{id}/finish — zakończenie sesji i usunięcie kanału Discord
    [Authorize]
    [HttpPost("{id:guid}/finish")]
    public async Task<ActionResult<AnnouncementResponse>> FinishSession(Guid id) {
        var userId = GetCurrentUserId();
        var announcement = await LoadAnnouncementWithDetails(id);

        if (announcement == null) {
            return NotFound(new { message = "Ogłoszenie nie istnieje." });
        }

        if (announcement.AuthorId != userId) {
            return Forbid();
        }

        if (!string.IsNullOrWhiteSpace(announcement.DiscordChannelId)) {
            await _discord.DeleteVoiceRoomAsync(announcement.DiscordChannelId);
        }

        announcement.IsActive = false;
        announcement.DiscordChannelId = null;

        await _db.SaveChangesAsync();

        return Ok(MapToResponse(announcement));
    }

    // POST: api/announcements/{id}/reviews — wystawienie ocen Karmy po zakończonej grze
    [Authorize]
    [HttpPost("{id:guid}/reviews")]
    public async Task<IActionResult> SubmitReviews(Guid id, [FromBody] SubmitReviewsRequest request) {
        var reviewerId = GetCurrentUserId();
        var announcement = await LoadAnnouncementWithDetails(id);

        if (announcement == null || announcement.IsActive) {
            return BadRequest(new { message = "Oceny można wystawić tylko po zakończonej sesji." });
        }

        var participantIds = announcement.Members.Select(m => m.UserId).ToHashSet();
        if (!participantIds.Contains(reviewerId)) {
            return Forbid();
        }

        foreach (var item in request.Reviews) {
            if (item.TargetUserId == reviewerId || !participantIds.Contains(item.TargetUserId)) {
                continue;
            }

            // Zapobieganie wielokrotnemu ocenianiu tego samego gracza dla tego ogłoszenia
            var alreadyReviewed = await _db.SessionReviews.AnyAsync(r =>
                r.AnnouncementTitle == announcement.Title &&
                r.ReviewerId == reviewerId &&
                r.TargetUserId == item.TargetUserId &&
                r.IsCompleted &&
                r.CreatedAt >= announcement.CreatedAt);
                

            if (alreadyReviewed) {
                continue;
            }

            var avgScore = Math.Round((item.Communication + item.Teamwork + item.Skill) / 3.0, 2);

            _db.SessionReviews.Add(new SessionReview {
                AnnouncementTitle = announcement.Title,
                ReviewerId = reviewerId,
                TargetUserId = item.TargetUserId,
                IsCompleted = true,
                AverageScore = avgScore
            });

            // Przeliczenie średniej Karmy w profilu ocenianego gracza
            var targetProfile = await _db.UserProfiles.FirstOrDefaultAsync(p => p.UserId == item.TargetUserId);
            if (targetProfile != null) {
                var totalScore = targetProfile.KarmaScore * targetProfile.VotesCount + avgScore;
                targetProfile.VotesCount += 1;
                targetProfile.KarmaScore = Math.Round(totalScore / targetProfile.VotesCount, 2);
            }
        }

        await _db.SaveChangesAsync();
        return Ok(new { message = "Oceny Karmy zostały zapisane." });
    }

    // Metoda pomocnicza ładująca ogłoszenie wraz z powiązanymi profilami
    private async Task<Announcement?> LoadAnnouncementWithDetails(Guid id) {
        return await _db.Announcements
            .Include(a => a.Author).ThenInclude(u => u.Profile)
            .Include(a => a.Members).ThenInclude(m => m.User).ThenInclude(u => u.Profile)
            .FirstOrDefaultAsync(a => a.Id == id);
    }

    // Mapowanie encji bazodanowej na obiekt odpowiedzi DTO
    private static AnnouncementResponse MapToResponse(Announcement a) {
        return new AnnouncementResponse {
            Id = a.Id,
            AuthorId = a.AuthorId,
            AuthorNickname = a.Author.Profile?.Nickname ?? "Gracz",
            AuthorKarma = a.Author.Profile?.KarmaScore ?? 5.0,
            Title = a.Title,
            GameMode = a.GameMode,
            Nation = a.Nation,
            BrMin = a.BrMin,
            BrMax = a.BrMax,
            MicRequired = a.MicRequired,
            MaxPlayers = a.MaxPlayers,
            Description = a.Description,
            IsActive = a.IsActive,
            DiscordInviteUrl = a.DiscordInviteUrl,
            CreatedAt = a.CreatedAt,
            Members = a.Members
                .OrderBy(m => m.JoinedAt)
                .Select(m => new SquadMemberDto {
                    UserId = m.UserId,
                    Nickname = m.User.Profile?.Nickname ?? "Gracz",
                    DiscordTag = m.User.Profile?.DiscordTag,
                    KarmaScore = m.User.Profile?.KarmaScore ?? 5.0,
                    VotesCount = m.User.Profile?.VotesCount ?? 1,
                    JoinedAt = m.JoinedAt
                })
                .ToList()
        };
    }
}