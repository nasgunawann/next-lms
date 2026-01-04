"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { FileText, Plus, Book, Clock } from "lucide-react";

export default function ClassworkPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const [topics, setTopics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);

  // Creation States
  const [newTopic, setNewTopic] = useState("");
  const [openTopic, setOpenTopic] = useState(false);

  const [openAssign, setOpenAssign] = useState(false);
  const [assignTitle, setAssignTitle] = useState("");
  const [assignDesc, setAssignDesc] = useState("");
  const [assignTopicId, setAssignTopicId] = useState("");
  const [assignType, setAssignType] = useState("assignment"); // assignment, material, quiz

  useEffect(() => {
    const getData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        const { data: p } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();
        setProfile(p);
      }

      fetchClasswork();
    };
    getData();
  }, [params.id, supabase]);

  const fetchClasswork = async () => {
    setLoading(true);
    // Fetch Topics
    const { data: topicsData } = await supabase
      .from("topics")
      .select("*")
      .eq("course_id", params.id)
      .order("order_index", { ascending: true });

    if (topicsData) {
      // For each topic, fetch assignments
      const topicsWithAssigns = await Promise.all(
        topicsData.map(async (topic) => {
          const { data: assigns } = await supabase
            .from("assignments")
            .select("*")
            .eq("topic_id", topic.id)
            .order("created_at", { ascending: true });
          return { ...topic, assignments: assigns || [] };
        })
      );
      setTopics(topicsWithAssigns);
    }
    setLoading(false);
  };

  const handleCreateTopic = async () => {
    if (!newTopic.trim()) return;

    const { error } = await supabase.from("topics").insert({
      course_id: params.id,
      title: newTopic,
      order_index: topics.length, // simple append
    });

    if (error) {
      toast.error("Gagal buat topik");
    } else {
      toast.success("Topik dibuat");
      setNewTopic("");
      setOpenTopic(false);
      fetchClasswork();
    }
  };

  const handleCreateAssignment = async () => {
    if (!assignTitle || !assignTopicId) {
      toast.error("Judul dan Topik wajib diisi");
      return;
    }

    const { error } = await supabase.from("assignments").insert({
      topic_id: assignTopicId,
      title: assignTitle,
      description: assignDesc,
      type: assignType,
      is_exam: assignType === "quiz" ? true : false,
    });

    if (error) {
      toast.error("Gagal buat tugas", { description: error.message });
    } else {
      toast.success("Tugas berhasil dibuat");
      setOpenAssign(false);
      // Reset form
      setAssignTitle("");
      setAssignDesc("");
      fetchClasswork();
    }
  };

  // Lecturer Controls
  const isLecturer = profile?.role === "lecturer";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Tugas Kelas</h2>

        {isLecturer && (
          <div className="flex gap-2">
            <Dialog open={openTopic} onOpenChange={setOpenTopic}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Plus className="mr-2 h-4 w-4" /> Topik
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Buat Topik Baru</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Nama Topik</Label>
                    <Input
                      value={newTopic}
                      onChange={(e) => setNewTopic(e.target.value)}
                      placeholder="Contoh: Pertemuan 1"
                    />
                  </div>
                  <Button onClick={handleCreateTopic} className="w-full">
                    Buat Topik
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={openAssign} onOpenChange={setOpenAssign}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" /> Buat Materi / Tugas
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-125">
                <DialogHeader>
                  <DialogTitle>Buat Tugas / Materi</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Judul</Label>
                    <Input
                      value={assignTitle}
                      onChange={(e) => setAssignTitle(e.target.value)}
                      placeholder="Judul Tugas..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Deskripsi</Label>
                    <Textarea
                      value={assignDesc}
                      onChange={(e) => setAssignDesc(e.target.value)}
                      placeholder="Instruksi pengerjaan..."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Topik</Label>
                      <Select
                        value={assignTopicId}
                        onValueChange={setAssignTopicId}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih Topik" />
                        </SelectTrigger>
                        <SelectContent>
                          {topics.map((t) => (
                            <SelectItem key={t.id} value={t.id}>
                              {t.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Tipe</Label>
                      <Select value={assignType} onValueChange={setAssignType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="material">
                            Materi (Bacaan)
                          </SelectItem>
                          <SelectItem value="assignment">
                            Tugas (Upload)
                          </SelectItem>
                          <SelectItem value="quiz">Ujian / Kuis</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button onClick={handleCreateAssignment} className="w-full">
                    Posting
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-10">Memuat data...</div>
      ) : (
        <Accordion
          type="multiple"
          defaultValue={topics.map((t) => t.id)}
          className="w-full space-y-4"
        >
          {topics.map((topic) => (
            <AccordionItem
              key={topic.id}
              value={topic.id}
              className="border rounded-lg px-4 bg-background"
            >
              <AccordionTrigger className="hover:no-underline text-xl font-semibold text-primary">
                {topic.title}
              </AccordionTrigger>
              <AccordionContent className="pt-2 pb-4 space-y-2">
                {topic.assignments.length > 0 ? (
                  topic.assignments.map((assign: any) => (
                    <Card
                      key={assign.id}
                      className="hover:bg-muted/50 transition-colors cursor-pointer border-l-4 border-l-transparent hover:border-l-primary"
                    >
                      <CardContent className="flex items-center p-4 gap-4">
                        <div
                          className={`p-2 rounded-full ${
                            assign.type === "material"
                              ? "bg-muted text-muted-foreground"
                              : assign.type === "quiz"
                              ? "bg-accent text-accent-foreground"
                              : "bg-primary/10 text-primary"
                          }`}
                        >
                          {assign.type === "material" ? (
                            <Book className="h-5 w-5" />
                          ) : assign.type === "quiz" ? (
                            <Clock className="h-5 w-5" />
                          ) : (
                            <FileText className="h-5 w-5" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-base text-card-foreground">
                            {assign.title}
                          </h4>
                          {assign.due_date && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Tenggat:{" "}
                              {new Date(assign.due_date).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground italic py-2 text-center">
                    Belum ada materi atau tugas.
                  </p>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}

          {topics.length === 0 && (
            <div className="text-center py-12 border-2 border-dashed border-border rounded-lg text-muted-foreground bg-background">
              Belum ada topik pembelajaran.
              {isLecturer && " Silakan buat topik baru."}
            </div>
          )}
        </Accordion>
      )}
    </div>
  );
}
