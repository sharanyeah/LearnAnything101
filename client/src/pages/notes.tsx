import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useLearningPlan } from "@/hooks/use-learning-plan";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LocalApi } from "@/lib/localApi";
import type { Note } from "@shared/schema";
import { Plus, StickyNote, Trash2 } from "lucide-react";
import { format } from "date-fns";

export default function Notes() {
  const [location] = useLocation();
  const planId = location.match(/\/plan\/([^/]+)\/notes/)?.[1];
  const [newNoteContent, setNewNoteContent] = useState("");
  const { data: currentPlan } = useLearningPlan(planId);
  const queryClient = useQueryClient();

  const { data: notes = [], isLoading } = useQuery<Note[]>({
    queryKey: ["notes", currentPlan?.id],
    queryFn: async () => {
      if (!currentPlan?.id) return [];
      return LocalApi.getNotesByPlanId(currentPlan.id);
    },
    enabled: !!currentPlan?.id,
  });

  const createNote = useMutation({
    mutationFn: async (content: string) => {
      if (!currentPlan?.id) throw new Error("No plan selected");
      return LocalApi.createNote({
        planId: currentPlan.id,
        content,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes", currentPlan?.id] });
      setNewNoteContent("");
    },
  });

  const deleteNote = useMutation({
    mutationFn: async (noteId: string) => {
      return LocalApi.deleteNote(noteId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes", currentPlan?.id] });
    },
  });

  function handleAddNote() {
    if (newNoteContent.trim()) {
      createNote.mutate(newNoteContent.trim());
    }
  }

  function handleDeleteNote(noteId: string) {
    if (confirm("Are you sure you want to delete this note?")) {
      deleteNote.mutate(noteId);
    }
  }

  function handleKeyPress(event: React.KeyboardEvent) {
    if (event.key === 'Enter' && event.ctrlKey) {
      event.preventDefault();
      handleAddNote();
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!currentPlan) {
    return (
      <div className="text-center py-16">
        <StickyNote className="mx-auto mb-4 text-muted-foreground" size={48} />
        <h3 className="text-lg font-medium mb-2">No Learning Plan Found</h3>
        <p className="text-muted-foreground">Your notes will appear here after creating a learning plan.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Add Note Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus size={20} />
            Add New Note
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="new-note">Write your thoughts</Label>
              <Textarea
                id="new-note"
                className="mt-2 resize-none"
                rows={4}
                placeholder="Capture your insights, questions, or key takeaways from your learning..."
                value={newNoteContent}
                onChange={(e) => setNewNoteContent(e.target.value)}
                onKeyDown={handleKeyPress}
              />
            </div>
            <div className="flex justify-between items-center">
              <p className="text-sm text-muted-foreground">
                Press Ctrl + Enter to save quickly
              </p>
              <Button 
                onClick={handleAddNote} 
                disabled={!newNoteContent.trim() || createNote.isPending}
                className="min-w-24"
              >
                {createNote.isPending ? "Saving..." : "Save Note"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Saved Notes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <StickyNote size={20} />
            My Notes ({notes.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {notes.length === 0 ? (
            <div className="text-center py-12">
              <StickyNote className="mx-auto mb-4 text-muted-foreground" size={32} />
              <p className="text-muted-foreground">
                No notes yet. Start capturing your learning insights!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {notes.map((note: Note) => (
                <div
                  key={note.id}
                  className="p-4 bg-muted/50 rounded-lg border-l-4 border-l-primary hover:bg-muted/70 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-muted-foreground">
                      {note.createdAt ? format(new Date(note.createdAt), 'MMM dd, yyyy • h:mm a') : 'Just now'}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteNote(note.id)}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {note.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}