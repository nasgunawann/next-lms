"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { id as idLocale } from "date-fns/locale";

export default function CourseStreamPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const [posts, setPosts] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const getData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);

      const { data } = await supabase
        .from("stream_posts")
        .select(
          `
          *,
          author:profiles(*)
        `
        )
        .eq("course_id", params.id)
        .order("created_at", { ascending: false });

      if (data) setPosts(data);
    };
    getData();

    const channel = supabase
      .channel("stream_posts")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "stream_posts",
          filter: `course_id=eq.${params.id}`,
        },
        (payload) => {
          supabase
            .from("stream_posts")
            .select(`*, author:profiles(*)`)
            .eq("course_id", params.id)
            .order("created_at", { ascending: false })
            .then(({ data }) => {
              if (data) setPosts(data);
            });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [params.id, supabase]);

  const handlePost = async () => {
    if (!content.trim() || !user) return;

    setLoading(true);
    const { error } = await supabase.from("stream_posts").insert({
      course_id: params.id,
      author_id: user.id,
      content: content,
    });

    if (error) {
      toast.error("Gagal memposting", { description: error.message });
    } else {
      toast.success("Berhasil diposting");
      setContent("");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Post Input */}
      <Card className="shadow-md">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <Avatar>
              <AvatarFallback>Me</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-4">
              <Textarea
                placeholder="Umumkan sesuatu ke kelas ini..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="resize-none"
              />
              <div className="flex justify-end">
                <Button onClick={handlePost} disabled={loading}>
                  {loading ? "Memposting..." : "Posting"}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Posts Stream */}
      <div className="space-y-4">
        {posts.map((post) => (
          <Card
            key={post.id}
            className="shadow-sm hover:shadow-md transition-shadow"
          >
            <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-2">
              <Avatar>
                <AvatarImage src={post.author?.avatar_url} />
                <AvatarFallback>
                  {post.author?.full_name?.charAt(0) || "?"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h3 className="font-semibold text-sm">
                  {post.author?.full_name || "Unknown User"}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(post.created_at), {
                    addSuffix: true,
                    locale: idLocale,
                  })}
                </p>
              </div>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">
                {post.content}
              </p>
            </CardContent>
          </Card>
        ))}

        {posts.length === 0 && (
          <div className="text-center py-10 text-gray-500">
            Belum ada postingan di kelas ini.
          </div>
        )}
      </div>
    </div>
  );
}
