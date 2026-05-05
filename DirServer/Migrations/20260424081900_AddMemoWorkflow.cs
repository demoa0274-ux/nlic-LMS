using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AuthDemo.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddMemoWorkflow : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Memos",
                columns: table => new
                {
                    MemoId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    MemoNumber = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    Subject = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    MemoType = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    DepartmentId = table.Column<int>(type: "int", nullable: true),
                    Priority = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Body = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: false),
                    CurrentStatus = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETUTCDATE()"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Memos", x => x.MemoId);
                    table.ForeignKey(
                        name: "FK_Memos_Departments_DepartmentId",
                        column: x => x.DepartmentId,
                        principalTable: "Departments",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Memos_Users_CreatedByUserId",
                        column: x => x.CreatedByUserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "MemoWorkflowSteps",
                columns: table => new
                {
                    WorkflowStepId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    MemoId = table.Column<int>(type: "int", nullable: false),
                    AssignedUserId = table.Column<int>(type: "int", nullable: false),
                    Role = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    SequenceOrder = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    ActionTimestamp = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Remarks = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    IsSigned = table.Column<bool>(type: "bit", nullable: false),
                    SignatureHash = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MemoWorkflowSteps", x => x.WorkflowStepId);
                    table.ForeignKey(
                        name: "FK_MemoWorkflowSteps_Memos_MemoId",
                        column: x => x.MemoId,
                        principalTable: "Memos",
                        principalColumn: "MemoId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_MemoWorkflowSteps_Users_AssignedUserId",
                        column: x => x.AssignedUserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Memos_CreatedAt",
                table: "Memos",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_Memos_CreatedByUserId",
                table: "Memos",
                column: "CreatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_Memos_CurrentStatus",
                table: "Memos",
                column: "CurrentStatus");

            migrationBuilder.CreateIndex(
                name: "IX_Memos_DepartmentId",
                table: "Memos",
                column: "DepartmentId");

            migrationBuilder.CreateIndex(
                name: "IX_Memos_MemoNumber",
                table: "Memos",
                column: "MemoNumber",
                unique: true,
                filter: "[MemoNumber] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_MemoWorkflowSteps_AssignedUserId",
                table: "MemoWorkflowSteps",
                column: "AssignedUserId");

            migrationBuilder.CreateIndex(
                name: "IX_MemoWorkflowSteps_MemoId",
                table: "MemoWorkflowSteps",
                column: "MemoId");

            migrationBuilder.CreateIndex(
                name: "IX_MemoWorkflowSteps_MemoId_SequenceOrder",
                table: "MemoWorkflowSteps",
                columns: new[] { "MemoId", "SequenceOrder" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_MemoWorkflowSteps_Status",
                table: "MemoWorkflowSteps",
                column: "Status");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "MemoWorkflowSteps");

            migrationBuilder.DropTable(
                name: "Memos");
        }
    }
}
