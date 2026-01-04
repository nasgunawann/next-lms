import Link from "next/link";
import { AlertCircle, GraduationCap, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardActions } from "@/components/DashboardActions";

interface DashboardProps {
  user: any;
  announcements: any[];
  enrolledCourses: any[];
}

export function Dashboard({
  user,
  announcements,
  enrolledCourses,
}: DashboardProps) {
  return (
    <div className="container mx-auto py-8 px-4">
      {/* Global Announcements */}
      {announcements && announcements.length > 0 && (
        <div className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold flex items-center gap-2 text-foreground">
            <AlertCircle className="h-6 w-6 text-primary" />
            Pengumuman Kampus
          </h2>
          <div className="grid gap-4">
            {announcements.map((ann) => (
              <Card key={ann.id} className="bg-background border-primary/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-primary font-bold">
                    {ann.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{ann.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Courses Grid */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2 text-foreground">
          <GraduationCap className="h-6 w-6 text-primary" />
          Mata Kuliah Saya
        </h2>
        <DashboardActions userId={user.id} />
      </div>

      {enrolledCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrolledCourses.map((item: any) => (
            <Link href={`/courses/${item.course.id}`} key={item.id}>
              <Card className="hover:shadow-lg transition-shadow h-full cursor-pointer group bg-card border-border">
                <div className="h-32 bg-linear-to-r from-primary to-accent rounded-t-xl p-6 text-primary-foreground">
                  <h3 className="text-2xl font-bold line-clamp-2">
                    {item.course.name}
                  </h3>
                  <p className="opacity-90 font-mono">{item.course.code}</p>
                </div>
                <CardContent className="pt-4">
                  <p className="text-muted-foreground line-clamp-2 min-h-12">
                    {item.course.description || "Tidak ada deskripsi."}
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{item.course.semester || "Semester Umum"}</span>
                    <span className="mx-2">•</span>
                    <span>{item.course.sks} SKS</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border-2 border-dashed border-border rounded-lg bg-background">
          <p className="text-muted-foreground mb-4">
            Anda belum terdaftar di mata kuliah manapun.
          </p>
          <DashboardActions userId={user.id} />
        </div>
      )}
    </div>
  );
}
