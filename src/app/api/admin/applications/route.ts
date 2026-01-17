import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

export async function GET(request: NextRequest) {
    try {
        // Simple password check via header
        const password = request.headers.get("x-admin-password");
        if (password !== "1234") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const supabase = createServerClient();

        const { data, error } = await supabase
            .from("applications")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Supabase error:", error);
            return NextResponse.json(
                { error: "Failed to fetch applications", details: error.message },
                { status: 500 }
            );
        }

        // Calculate statistics
        const totalApplications = data?.length || 0;
        const eligibleCount = data?.filter((app) => app.is_eligible).length || 0;
        const pendingCount =
            data?.filter((app) => app.status === "pending").length || 0;
        const approvedCount =
            data?.filter((app) => app.status === "approved").length || 0;
        const rejectedCount =
            data?.filter((app) => app.status === "rejected").length || 0;

        // Calculate average income and rent
        const avgIncome =
            data && data.length > 0
                ? data.reduce((sum, app) => sum + (parseFloat(app.income) || 0), 0) /
                data.length
                : 0;
        const avgRent =
            data && data.length > 0
                ? data.reduce((sum, app) => sum + (parseFloat(app.rent) || 0), 0) /
                data.length
                : 0;

        // Group by marital status
        const maritalStatusStats = data?.reduce(
            (acc, app) => {
                const status = app.marital_status || "unknown";
                acc[status] = (acc[status] || 0) + 1;
                return acc;
            },
            {} as Record<string, number>
        );

        // Group by date (last 7 days)
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - i));
            return date.toISOString().split("T")[0];
        });

        const applicationsByDate = last7Days.map((date) => ({
            date,
            count:
                data?.filter(
                    (app) => app.created_at && app.created_at.startsWith(date)
                ).length || 0,
        }));

        return NextResponse.json({
            applications: data,
            stats: {
                total: totalApplications,
                eligible: eligibleCount,
                notEligible: totalApplications - eligibleCount,
                pending: pendingCount,
                approved: approvedCount,
                rejected: rejectedCount,
                avgIncome: Math.round(avgIncome),
                avgRent: Math.round(avgRent),
                maritalStatus: maritalStatusStats,
                byDate: applicationsByDate,
            },
        });
    } catch (error) {
        console.error("API error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

// Update application status
export async function PATCH(request: NextRequest) {
    try {
        const password = request.headers.get("x-admin-password");
        if (password !== "1234") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { id, status, admin_notes } = body;

        if (!id || !status) {
            return NextResponse.json(
                { error: "Missing id or status" },
                { status: 400 }
            );
        }

        const supabase = createServerClient();

        const { data, error } = await supabase
            .from("applications")
            .update({ status, admin_notes })
            .eq("id", id)
            .select()
            .single();

        if (error) {
            return NextResponse.json(
                { error: "Failed to update", details: error.message },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true, application: data });
    } catch (error) {
        console.error("API error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
