import { createClient } from "@/lib/supabase/server";
import { LandingPage } from "@/components/LandingPage";
import { Dashboard } from "@/components/Dashboard";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <LandingPage />;
  }

  // Authenticated: Fetch Data
  let ownedCourses: any[] = [];
  try {
    const { data } = await supabase
      .from("courses")
      .select("*")
      .eq("instructor_id", user.id);
    if (data) ownedCourses = data;
  } catch (e) {
    console.error("Error fetching owned courses", e);
  }

  let enrollments: any[] = [];
  try {
    const { data } = await supabase
      .from("enrollments")
      .select(`*, course:courses(*)`)
      .eq("student_id", user.id);
    if (data) enrollments = data;
  } catch (e) {
    console.error("Error fetching enrollments", e);
  }

  let announcements: any[] = [];
  try {
    const { data } = await supabase
      .from("global_announcements")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(3);
    if (data) announcements = data;
  } catch (e) {
    console.error("Error fetching announcements", e);
  }

  // Merge lists
  const displayCourses = [
    ...(ownedCourses || []).map((c: any) => ({
      course: c,
      id: `owned-${c.id}`,
    })), // fake enrollment shape
    ...(enrollments || []),
  ].filter(
    (v: any, i, a) =>
      a.findIndex((v2: any) => v2.course?.id === v.course?.id) === i
  ); // dedup

  return (
    <Dashboard
      user={user}
      announcements={announcements}
      enrolledCourses={displayCourses}
    />
  );
}
