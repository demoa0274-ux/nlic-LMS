using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AuthDemo.Api.Migrations
{
    /// <inheritdoc />
    public partial class MemoWorkflowDocAlignment : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_MemoWorkflowSteps_MemoId_SequenceOrder",
                table: "MemoWorkflowSteps");

            migrationBuilder.AddColumn<bool>(
                name: "IsCurrentRevision",
                table: "MemoWorkflowSteps",
                type: "bit",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<int>(
                name: "RevisionNo",
                table: "MemoWorkflowSteps",
                type: "int",
                nullable: false,
                defaultValue: 1);

            migrationBuilder.AddColumn<string>(
                name: "SignatureMetadata",
                table: "MemoWorkflowSteps",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "SignedAt",
                table: "MemoWorkflowSteps",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "MemoNumber",
                table: "Memos",
                type: "nvarchar(80)",
                maxLength: 80,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50,
                oldNullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "ApprovedAt",
                table: "Memos",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsPublished",
                table: "Memos",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "RevertedAt",
                table: "Memos",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "RevisionNo",
                table: "Memos",
                type: "int",
                nullable: false,
                defaultValue: 1);

            migrationBuilder.AddColumn<DateTime>(
                name: "SubmittedAt",
                table: "Memos",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "VetoedAt",
                table: "Memos",
                type: "datetime2",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "MemoAuditLogs",
                columns: table => new
                {
                    MemoAuditLogId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    MemoId = table.Column<int>(type: "int", nullable: false),
                    ActorUserId = table.Column<int>(type: "int", nullable: false),
                    WorkflowStepId = table.Column<int>(type: "int", nullable: true),
                    Action = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    FromStatus = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: true),
                    ToStatus = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: true),
                    FromStepStatus = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: true),
                    ToStepStatus = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: true),
                    Remarks = table.Column<string>(type: "nvarchar(3000)", maxLength: 3000, nullable: true),
                    RevisionNo = table.Column<int>(type: "int", nullable: false, defaultValue: 1),
                    IsSigned = table.Column<bool>(type: "bit", nullable: false),
                    SignatureHash = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    IpAddress = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    UserAgent = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    Timestamp = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETUTCDATE()")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MemoAuditLogs", x => x.MemoAuditLogId);
                    table.ForeignKey(
                        name: "FK_MemoAuditLogs_MemoWorkflowSteps_WorkflowStepId",
                        column: x => x.WorkflowStepId,
                        principalTable: "MemoWorkflowSteps",
                        principalColumn: "WorkflowStepId");
                    table.ForeignKey(
                        name: "FK_MemoAuditLogs_Memos_MemoId",
                        column: x => x.MemoId,
                        principalTable: "Memos",
                        principalColumn: "MemoId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_MemoAuditLogs_Users_ActorUserId",
                        column: x => x.ActorUserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_MemoWorkflowSteps_IsCurrentRevision",
                table: "MemoWorkflowSteps",
                column: "IsCurrentRevision");

            migrationBuilder.CreateIndex(
                name: "IX_MemoWorkflowSteps_MemoId_SequenceOrder_RevisionNo",
                table: "MemoWorkflowSteps",
                columns: new[] { "MemoId", "SequenceOrder", "RevisionNo" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_MemoWorkflowSteps_RevisionNo",
                table: "MemoWorkflowSteps",
                column: "RevisionNo");

            migrationBuilder.CreateIndex(
                name: "IX_MemoWorkflowSteps_Role",
                table: "MemoWorkflowSteps",
                column: "Role");

            migrationBuilder.CreateIndex(
                name: "IX_Memos_IsPublished",
                table: "Memos",
                column: "IsPublished");

            migrationBuilder.CreateIndex(
                name: "IX_Memos_RevisionNo",
                table: "Memos",
                column: "RevisionNo");

            migrationBuilder.CreateIndex(
                name: "IX_Memos_UpdatedAt",
                table: "Memos",
                column: "UpdatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_MemoAuditLogs_Action",
                table: "MemoAuditLogs",
                column: "Action");

            migrationBuilder.CreateIndex(
                name: "IX_MemoAuditLogs_ActorUserId",
                table: "MemoAuditLogs",
                column: "ActorUserId");

            migrationBuilder.CreateIndex(
                name: "IX_MemoAuditLogs_MemoId",
                table: "MemoAuditLogs",
                column: "MemoId");

            migrationBuilder.CreateIndex(
                name: "IX_MemoAuditLogs_RevisionNo",
                table: "MemoAuditLogs",
                column: "RevisionNo");

            migrationBuilder.CreateIndex(
                name: "IX_MemoAuditLogs_Timestamp",
                table: "MemoAuditLogs",
                column: "Timestamp");

            migrationBuilder.CreateIndex(
                name: "IX_MemoAuditLogs_WorkflowStepId",
                table: "MemoAuditLogs",
                column: "WorkflowStepId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "MemoAuditLogs");

            migrationBuilder.DropIndex(
                name: "IX_MemoWorkflowSteps_IsCurrentRevision",
                table: "MemoWorkflowSteps");

            migrationBuilder.DropIndex(
                name: "IX_MemoWorkflowSteps_MemoId_SequenceOrder_RevisionNo",
                table: "MemoWorkflowSteps");

            migrationBuilder.DropIndex(
                name: "IX_MemoWorkflowSteps_RevisionNo",
                table: "MemoWorkflowSteps");

            migrationBuilder.DropIndex(
                name: "IX_MemoWorkflowSteps_Role",
                table: "MemoWorkflowSteps");

            migrationBuilder.DropIndex(
                name: "IX_Memos_IsPublished",
                table: "Memos");

            migrationBuilder.DropIndex(
                name: "IX_Memos_RevisionNo",
                table: "Memos");

            migrationBuilder.DropIndex(
                name: "IX_Memos_UpdatedAt",
                table: "Memos");

            migrationBuilder.DropColumn(
                name: "IsCurrentRevision",
                table: "MemoWorkflowSteps");

            migrationBuilder.DropColumn(
                name: "RevisionNo",
                table: "MemoWorkflowSteps");

            migrationBuilder.DropColumn(
                name: "SignatureMetadata",
                table: "MemoWorkflowSteps");

            migrationBuilder.DropColumn(
                name: "SignedAt",
                table: "MemoWorkflowSteps");

            migrationBuilder.DropColumn(
                name: "ApprovedAt",
                table: "Memos");

            migrationBuilder.DropColumn(
                name: "IsPublished",
                table: "Memos");

            migrationBuilder.DropColumn(
                name: "RevertedAt",
                table: "Memos");

            migrationBuilder.DropColumn(
                name: "RevisionNo",
                table: "Memos");

            migrationBuilder.DropColumn(
                name: "SubmittedAt",
                table: "Memos");

            migrationBuilder.DropColumn(
                name: "VetoedAt",
                table: "Memos");

            migrationBuilder.AlterColumn<string>(
                name: "MemoNumber",
                table: "Memos",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(80)",
                oldMaxLength: 80,
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_MemoWorkflowSteps_MemoId_SequenceOrder",
                table: "MemoWorkflowSteps",
                columns: new[] { "MemoId", "SequenceOrder" },
                unique: true);
        }
    }
}
