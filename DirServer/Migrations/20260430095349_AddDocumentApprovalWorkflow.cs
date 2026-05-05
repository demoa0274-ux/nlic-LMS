using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AuthDemo.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddDocumentApprovalWorkflow : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ApprovalRemarks",
                table: "Documents",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "ApprovedAt",
                table: "Documents",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ApprovedByUserId",
                table: "Documents",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Documents_ApprovedByUserId",
                table: "Documents",
                column: "ApprovedByUserId");

            migrationBuilder.AddForeignKey(
                name: "FK_Documents_Users_ApprovedByUserId",
                table: "Documents",
                column: "ApprovedByUserId",
                principalTable: "Users",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Documents_Users_ApprovedByUserId",
                table: "Documents");

            migrationBuilder.DropIndex(
                name: "IX_Documents_ApprovedByUserId",
                table: "Documents");

            migrationBuilder.DropColumn(
                name: "ApprovalRemarks",
                table: "Documents");

            migrationBuilder.DropColumn(
                name: "ApprovedAt",
                table: "Documents");

            migrationBuilder.DropColumn(
                name: "ApprovedByUserId",
                table: "Documents");
        }
    }
}
