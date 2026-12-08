using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace SmartFinance.Core.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddCategoriesAndTransactions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Categories",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    Type = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    IsDefault = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Categories", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Categories_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Transactions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CategoryId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    TransactionDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Transactions", x => x.Id);
                    table.CheckConstraint("CK_Transactions_Amount", "[Amount] > 0");
                    table.ForeignKey(
                        name: "FK_Transactions_Categories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "Categories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Transactions_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "Categories",
                columns: new[] { "Id", "CreatedAtUtc", "IsDefault", "Name", "Type", "UserId" },
                values: new object[,]
                {
                    { new Guid("10000000-0000-0000-0000-000000000001"), new DateTime(2026, 12, 8, 6, 58, 47, 342, DateTimeKind.Utc).AddTicks(6114), true, "Food", "Expense", null },
                    { new Guid("10000000-0000-0000-0000-000000000002"), new DateTime(2026, 12, 8, 6, 58, 47, 343, DateTimeKind.Utc).AddTicks(1376), true, "Shopping", "Expense", null },
                    { new Guid("10000000-0000-0000-0000-000000000003"), new DateTime(2026, 12, 8, 6, 58, 47, 343, DateTimeKind.Utc).AddTicks(1412), true, "Transport", "Expense", null },
                    { new Guid("10000000-0000-0000-0000-000000000004"), new DateTime(2026, 12, 8, 6, 58, 47, 343, DateTimeKind.Utc).AddTicks(1417), true, "Bills", "Expense", null },
                    { new Guid("10000000-0000-0000-0000-000000000005"), new DateTime(2026, 12, 8, 6, 58, 47, 343, DateTimeKind.Utc).AddTicks(1423), true, "Healthcare", "Expense", null },
                    { new Guid("10000000-0000-0000-0000-000000000006"), new DateTime(2026, 12, 8, 6, 58, 47, 343, DateTimeKind.Utc).AddTicks(1428), true, "Entertainment", "Expense", null },
                    { new Guid("10000000-0000-0000-0000-000000000007"), new DateTime(2026, 12, 8, 6, 58, 47, 343, DateTimeKind.Utc).AddTicks(1433), true, "Salary", "Income", null },
                    { new Guid("10000000-0000-0000-0000-000000000008"), new DateTime(2026, 12, 8, 6, 58, 47, 343, DateTimeKind.Utc).AddTicks(1473), true, "Freelance", "Income", null },
                    { new Guid("10000000-0000-0000-0000-000000000009"), new DateTime(2026, 12, 8, 6, 58, 47, 343, DateTimeKind.Utc).AddTicks(1478), true, "Investment", "Income", null }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Categories_UserId_Name_Type",
                table: "Categories",
                columns: new[] { "UserId", "Name", "Type" },
                unique: true,
                filter: "[UserId] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Transactions_CategoryId",
                table: "Transactions",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_Transactions_UserId_TransactionDate",
                table: "Transactions",
                columns: new[] { "UserId", "TransactionDate" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Transactions");

            migrationBuilder.DropTable(
                name: "Categories");
        }
    }
}
