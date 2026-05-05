using AuthDemo.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace AuthDemo.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<AppUser> Users => Set<AppUser>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<Document> Documents => Set<Document>();
    public DbSet<DocumentView> DocumentViews => Set<DocumentView>();
    public DbSet<Notification> Notifications => Set<Notification>();

    public DbSet<Memo> Memos => Set<Memo>();
    public DbSet<MemoWorkflowStep> MemoWorkflowSteps => Set<MemoWorkflowStep>();
    public DbSet<MemoAuditLog> MemoAuditLogs => Set<MemoAuditLog>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<AppUser>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<Role>().HasData(
            new Role { Id = 1, Name = AppRoles.Staff },
            new Role { Id = 2, Name = AppRoles.UnitHead },
            new Role { Id = 3, Name = AppRoles.DeptHead },
            new Role { Id = 4, Name = AppRoles.Executive }
        );

        modelBuilder.Entity<Department>().HasData(
            new Department { Id = 1, Name = "HR", Code = "HR" },
            new Department { Id = 2, Name = "IT", Code = "IT" },
            new Department { Id = 3, Name = "Finance", Code = "FIN" },
            new Department { Id = 4, Name = "Operations", Code = "OPS" }
        );

        modelBuilder.Entity<Document>(entity =>
        {
            entity.Property(d => d.Title)
                .HasMaxLength(200)
                .IsRequired();

            entity.Property(d => d.DocumentType)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(d => d.Description)
                .HasMaxLength(4000)
                .IsRequired();

            entity.Property(d => d.UploaderName)
                .HasMaxLength(150)
                .IsRequired();

            entity.Property(d => d.UploaderEmail)
                .HasMaxLength(150)
                .IsRequired();

            entity.Property(d => d.Position)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(d => d.FileName)
                .HasMaxLength(255)
                .IsRequired();

            entity.Property(d => d.StoredFileName)
                .HasMaxLength(255)
                .IsRequired();

            entity.Property(d => d.ContentType)
                .HasMaxLength(150)
                .IsRequired();

            entity.Property(d => d.FolderPath)
                .HasMaxLength(500)
                .IsRequired()
                .HasDefaultValue("");

            entity.Property(d => d.LetterType)
                .HasMaxLength(100);

            entity.Property(d => d.Subject)
                .HasMaxLength(300);

            entity.Property(d => d.Priority)
                .HasMaxLength(50);

            entity.Property(d => d.Status)
                .HasMaxLength(50)
                .HasDefaultValue("Pending");

            entity.Property(d => d.FiscalYear)
                .HasMaxLength(50);

            entity.Property(d => d.ReferenceNumber)
                .HasMaxLength(100);

            entity.Property(d => d.Tags)
                .HasMaxLength(500);

            entity.HasOne(d => d.Department)
                .WithMany(d => d.Documents)
                .HasForeignKey(d => d.DepartmentId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(d => d.UploadedByUser)
                .WithMany()
                .HasForeignKey(d => d.UploadedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasIndex(d => d.DepartmentId);
            entity.HasIndex(d => d.DocumentType);
            entity.HasIndex(d => d.Priority);
            entity.HasIndex(d => d.Status);
            entity.HasIndex(d => d.CreatedAt);
        });

        modelBuilder.Entity<DocumentView>()
            .Property(v => v.Action)
            .HasMaxLength(50)
            .IsRequired();

        modelBuilder.Entity<DocumentView>()
            .Property(v => v.IpAddress)
            .HasMaxLength(100);

        modelBuilder.Entity<DocumentView>()
            .Property(v => v.UserAgent)
            .HasMaxLength(1000);

        modelBuilder.Entity<DocumentView>()
            .HasOne(v => v.Document)
            .WithMany(d => d.Views)
            .HasForeignKey(v => v.DocumentId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<DocumentView>()
            .HasOne(v => v.User)
            .WithMany()
            .HasForeignKey(v => v.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Notification>(entity =>
        {
            entity.Property(n => n.Title)
                .HasMaxLength(200)
                .IsRequired();

            entity.Property(n => n.Message)
                .HasMaxLength(1000)
                .IsRequired();

            entity.Property(n => n.Type)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(n => n.ActionUrl)
                .HasMaxLength(500);

            entity.HasOne(n => n.Document)
                .WithMany()
                .HasForeignKey(n => n.DocumentId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(n => n.RecipientUser)
                .WithMany()
                .HasForeignKey(n => n.RecipientUserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasIndex(n => new { n.RecipientUserId, n.IsRead, n.CreatedAt });
        });

        modelBuilder.Entity<Memo>(entity =>
        {
            entity.ToTable("Memos");

            entity.HasKey(m => m.MemoId);

            entity.Property(m => m.MemoNumber)
                .HasMaxLength(80);

            entity.Property(m => m.Subject)
                .HasMaxLength(255)
                .IsRequired();

            entity.Property(m => m.MemoType)
                .HasMaxLength(100);

            entity.Property(m => m.Body)
                .IsRequired();

            entity.Property(m => m.Priority)
                .HasConversion<string>()
                .HasMaxLength(20)
                .IsRequired();

            entity.Property(m => m.CurrentStatus)
                .HasConversion<string>()
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(m => m.CreatedAt)
                .HasDefaultValueSql("GETUTCDATE()");

            entity.Property(m => m.RevisionNo)
                .HasDefaultValue(1);

            entity.Property(m => m.IsPublished)
                .HasDefaultValue(false);

            entity.HasOne<AppUser>()
                .WithMany()
                .HasForeignKey(m => m.CreatedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne<Department>()
                .WithMany()
                .HasForeignKey(m => m.DepartmentId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasMany(m => m.WorkflowSteps)
                .WithOne(w => w.Memo)
                .HasForeignKey(w => w.MemoId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(m => m.AuditLogs)
                .WithOne(a => a.Memo)
                .HasForeignKey(a => a.MemoId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(m => m.MemoNumber)
                .IsUnique()
                .HasFilter("[MemoNumber] IS NOT NULL");

            entity.HasIndex(m => m.CreatedByUserId);
            entity.HasIndex(m => m.DepartmentId);
            entity.HasIndex(m => m.CurrentStatus);
            entity.HasIndex(m => m.CreatedAt);
            entity.HasIndex(m => m.UpdatedAt);
            entity.HasIndex(m => m.RevisionNo);
            entity.HasIndex(m => m.IsPublished);
        });

        modelBuilder.Entity<MemoWorkflowStep>(entity =>
        {
            entity.ToTable("MemoWorkflowSteps");

            entity.HasKey(w => w.WorkflowStepId);

            entity.Property(w => w.Role)
                .HasConversion<string>()
                .HasMaxLength(20)
                .IsRequired();

            entity.Property(w => w.Status)
                .HasConversion<string>()
                .HasMaxLength(20)
                .IsRequired();

            entity.Property(w => w.Remarks)
                .HasMaxLength(2000);

            entity.Property(w => w.SignatureHash)
                .HasMaxLength(255);

            entity.Property(w => w.SignatureMetadata)
                .HasMaxLength(1000);

            entity.Property(w => w.RevisionNo)
                .HasDefaultValue(1);

            entity.Property(w => w.IsCurrentRevision)
                .HasDefaultValue(true);

            entity.HasOne<AppUser>()
                .WithMany()
                .HasForeignKey(w => w.AssignedUserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasIndex(w => w.MemoId);
            entity.HasIndex(w => w.AssignedUserId);
            entity.HasIndex(w => w.Status);
            entity.HasIndex(w => w.Role);
            entity.HasIndex(w => w.RevisionNo);
            entity.HasIndex(w => w.IsCurrentRevision);

            entity.HasIndex(w => new { w.MemoId, w.SequenceOrder, w.RevisionNo })
                .IsUnique();
        });

        modelBuilder.Entity<MemoAuditLog>(entity =>
        {
            entity.ToTable("MemoAuditLogs");

            entity.HasKey(a => a.MemoAuditLogId);

            entity.Property(a => a.Action)
                .HasConversion<string>()
                .HasMaxLength(40)
                .IsRequired();

            entity.Property(a => a.FromStatus)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.Property(a => a.ToStatus)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.Property(a => a.FromStepStatus)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.Property(a => a.ToStepStatus)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.Property(a => a.Remarks)
                .HasMaxLength(3000);

            entity.Property(a => a.SignatureHash)
                .HasMaxLength(255);

            entity.Property(a => a.IpAddress)
                .HasMaxLength(100);

            entity.Property(a => a.UserAgent)
                .HasMaxLength(1000);

            entity.Property(a => a.Timestamp)
                .HasDefaultValueSql("GETUTCDATE()");

            entity.Property(a => a.RevisionNo)
                .HasDefaultValue(1);

            entity.HasOne<AppUser>()
                .WithMany()
                .HasForeignKey(a => a.ActorUserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne<MemoWorkflowStep>()
                .WithMany()
                .HasForeignKey(a => a.WorkflowStepId)
                .OnDelete(DeleteBehavior.NoAction);

            entity.HasIndex(a => a.MemoId);
            entity.HasIndex(a => a.ActorUserId);
            entity.HasIndex(a => a.WorkflowStepId);
            entity.HasIndex(a => a.Action);
            entity.HasIndex(a => a.Timestamp);
            entity.HasIndex(a => a.RevisionNo);
        });
    }
}