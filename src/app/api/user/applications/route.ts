import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

// Get user's applications
export async function GET(request: NextRequest) {
    try {
        const userId = request.nextUrl.searchParams.get("userId");
        const email = request.nextUrl.searchParams.get("email");

        if (!userId && !email) {
            return NextResponse.json(
                { error: "userId or email required" },
                { status: 400 }
            );
        }

        const supabase = createServerClient();

        // Build query to get applications by user_id OR email
        let query = supabase
            .from("applications")
            .select("*")
            .order("created_at", { ascending: false });

        if (userId && email) {
            query = query.or(`user_id.eq.${userId},email.ilike.${email}`);
        } else if (userId) {
            query = query.eq("user_id", userId);
        } else if (email) {
            query = query.ilike("email", email);
        }

        const { data, error } = await query;

        if (error) {
            console.error("Error fetching user applications:", error);
            return NextResponse.json(
                { error: "Failed to fetch applications" },
                { status: 500 }
            );
        }

        return NextResponse.json({ applications: data });
    } catch (error) {
        console.error("API error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
