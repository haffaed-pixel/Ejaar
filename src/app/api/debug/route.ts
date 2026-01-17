import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

// Debug endpoint to check database content
export async function GET(request: NextRequest) {
    const supabase = createServerClient();

    const email = request.nextUrl.searchParams.get("email");
    const userId = request.nextUrl.searchParams.get("userId");

    console.log("[DEBUG API] Checking database for:", { email, userId });

    // Get all applications (using service role key - bypasses RLS)
    const { data: allApps, error: allError } = await supabase
        .from("applications")
        .select("id, email, user_id, name, created_at")
        .order("created_at", { ascending: false })
        .limit(20);

    console.log("[DEBUG API] All applications:", allApps);
    console.log("[DEBUG API] Error:", allError);

    // Get all users
    const { data: allUsers, error: usersError } = await supabase
        .from("users")
        .select("id, email, name")
        .limit(10);

    console.log("[DEBUG API] All users:", allUsers);

    // Try to find applications by email
    let matchingApps = null;
    if (email) {
        const { data } = await supabase
            .from("applications")
            .select("*")
            .eq("email", email);
        matchingApps = data;
    }

    // Try to find applications by user_id
    let userApps = null;
    if (userId) {
        const { data } = await supabase
            .from("applications")
            .select("*")
            .eq("user_id", userId);
        userApps = data;
    }

    return NextResponse.json({
        totalApplications: allApps?.length || 0,
        applications: allApps,
        applicationsError: allError,
        totalUsers: allUsers?.length || 0,
        users: allUsers,
        usersError: usersError,
        matchingByEmail: matchingApps,
        matchingByUserId: userApps,
    });
}
