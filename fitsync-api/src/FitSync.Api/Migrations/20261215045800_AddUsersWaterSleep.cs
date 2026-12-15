using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FitSync.Api.Migrations;

/// <inheritdoc />
public partial class _20261215045800_AddUsersWaterSleep : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "users",
            columns: table => new
            {
                id = table.Column<Guid>(type: "uuid", nullable: false),
                full_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                email = table.Column<string>(type: "character varying(254)", maxLength: 254, nullable: false),
                password_hash = table.Column<string>(type: "text", nullable: false),
                role = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                height_cm = table.Column<decimal>(type: "numeric", nullable: true),
                current_weight_kg = table.Column<decimal>(type: "numeric", nullable: true),
                calorie_target = table.Column<int>(type: "integer", nullable: false),
                water_target_glasses = table.Column<int>(type: "integer", nullable: false),
                step_target = table.Column<int>(type: "integer", nullable: false),
                is_active = table.Column<bool>(type: "boolean", nullable: false),
                created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_users", x => x.id);
            });

        migrationBuilder.CreateTable(
            name: "sleep_logs",
            columns: table => new
            {
                id = table.Column<Guid>(type: "uuid", nullable: false),
                member_id = table.Column<Guid>(type: "uuid", nullable: false),
                night_date = table.Column<DateOnly>(type: "date", nullable: false),
                bedtime = table.Column<TimeOnly>(type: "time without time zone", nullable: false),
                wake_time = table.Column<TimeOnly>(type: "time without time zone", nullable: false),
                duration_min = table.Column<int>(type: "integer", nullable: false),
                quality = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_sleep_logs", x => x.id);
                table.ForeignKey(
                    name: "FK_sleep_logs_users_member_id",
                    column: x => x.member_id,
                    principalTable: "users",
                    principalColumn: "id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "water_logs",
            columns: table => new
            {
                id = table.Column<Guid>(type: "uuid", nullable: false),
                member_id = table.Column<Guid>(type: "uuid", nullable: false),
                date = table.Column<DateOnly>(type: "date", nullable: false),
                glasses = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_water_logs", x => x.id);
                table.ForeignKey(
                    name: "FK_water_logs_users_member_id",
                    column: x => x.member_id,
                    principalTable: "users",
                    principalColumn: "id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_sleep_logs_member_id_night_date",
            table: "sleep_logs",
            columns: new[] { "member_id", "night_date" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_users_email",
            table: "users",
            column: "email",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_water_logs_member_id_date",
            table: "water_logs",
            columns: new[] { "member_id", "date" },
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "sleep_logs");

        migrationBuilder.DropTable(
            name: "water_logs");

        migrationBuilder.DropTable(
            name: "users");
    }
}
