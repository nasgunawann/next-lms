import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function CourseLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await (await supabase).auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Verify Enrollment & Fetch Course Details
  const { data: enrollment } = await (
    await supabase
  )
    .from("enrollments")
    .select(
      `
      *,
      course:courses(*)
    `
    )
    .eq("student_id", user.id)
    .eq("course_id", params.id)
    .single();

  if (!enrollment) {
    // Check if instructor
    const { data: course } = await (await supabase)
      .from("courses")
      .select("*")
      .eq("id", params.id)
      .eq("instructor_id", user.id)
      .single();

    if (!course) {
      // return notFound() // Strict check disabled for now to debug
    }
  }

  // Re-fetch course to be sure
  const { data: course } = await (await supabase)
    .from("courses")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!course) return notFound();

  return (
    <div className="container mx-auto py-6 px-4 max-w-5xl">
      {/* Course Header */}
      <div className="bg-primary rounded-xl p-8 mb-6 text-primary-foreground shadow-lg">
        <h1 className="text-3xl font-bold">{course.name}</h1>
        <p className="text-xl opacity-90 font-mono mt-1">{course.code}</p>
        <div className="mt-4 flex gap-4 text-sm opacity-80">
          <span>{course.semester}</span>
          <span>•</span>
          <span>{course.sks} SKS</span>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b mb-6 overflow-x-auto">
        <Link
          href={`/courses/${params.id}`}
          className="px-4 py-2 border-b-2 border-transparent hover:border-gray-300 transition-colors"
        >
          Forum
        </Link>
        <Link
          href={`/courses/${params.id}/work`}
          className="px-4 py-2 border-b-2 border-transparent hover:border-gray-300 transition-colors"
        >
          Tugas Kelas
        </Link>
        <Link
          href={`/courses/${params.id}/people`}
          className="px-4 py-2 border-b-2 border-transparent hover:border-gray-300 transition-colors"
        >
          Anggota
        </Link>
        <Link
          href={`/courses/${params.id}/grades`}
          className="px-4 py-2 border-b-2 border-transparent hover:border-gray-300 transition-colors"
        >
          Nilai
        </Link>
        <Link
          href={`/courses/${params.id}/attendance`}
          className="px-4 py-2 border-b-2 border-transparent hover:border-gray-300 transition-colors"
        >
          Absensi
        </Link>
      </div>

      {children}
    </div>
  );
}
