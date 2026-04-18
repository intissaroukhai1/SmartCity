using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartCity.Migrations
{
    /// <inheritdoc />
    public partial class AddCategoryAndZoneToSignalement : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "CategoryId",
                table: "Signalements",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Zone",
                table: "Signalements",
                type: "text",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Signalements_CategoryId",
                table: "Signalements",
                column: "CategoryId");

            migrationBuilder.AddForeignKey(
                name: "FK_Signalements_Categories_CategoryId",
                table: "Signalements",
                column: "CategoryId",
                principalTable: "Categories",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Signalements_Categories_CategoryId",
                table: "Signalements");

            migrationBuilder.DropIndex(
                name: "IX_Signalements_CategoryId",
                table: "Signalements");

            migrationBuilder.DropColumn(
                name: "CategoryId",
                table: "Signalements");

            migrationBuilder.DropColumn(
                name: "Zone",
                table: "Signalements");
        }
    }
}
