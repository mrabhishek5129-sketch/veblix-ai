"use client";

import { Suspense, useState, useEffect, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import ChatPanel from "@/components/builder/ChatPanel";
import PreviewFrame from "@/components/builder/PreviewFrame";
import CodeViewer from "@/components/builder/CodeViewer";
import VersionTimeline from "@/components/builder/VersionTimeline";
import ExportModal from "@/components/builder/ExportModal";
import DeployModal from "@/components/builder/DeployModal";
import {
  ArrowLeft,
  Eye,
  Code2,
  Columns2,
  History,
  Download,
  Rocket,
  Zap,
  Loader2,
  AlertCircle,
  Pencil,
  Check,
} from "lucide-react";

interface ProjectVersion {
  id: string;
  versionNumber: number;
  prompt: string;
  filesJson: string;
  createdAt: string;
}

interface ChatMessage {
  id?: string;
  role: "user" | "assistant" | "system";
  content: string;
}

interface ProjectDetail {
  id: string;
  title: string;
  description?: string | null;
  versions: ProjectVersion[];
  messages: ChatMessage[];
}

function BuilderContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const { data: session, update: updateSession } = useSession();

  const projectId = params?.projectId as string;
  const initialPromptFromUrl = searchParams.get("initialPrompt") || "";

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [currentCode, setCurrentCode] = useState<string>("");
  const [currentVersion, setCurrentVersion] = useState<number>(1);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [viewMode, setViewMode] = useState<"preview" | "split" | "code">("split");
  const [mobileTab, setMobileTab] = useState<"chat" | "preview" | "code">("chat");
  const [loading, setLoading] = useState<boolean>(true);
  const [aiGenerating, setAiGenerating] = useState<boolean>(false);
  const [credits, setCredits] = useState<number>(
    (session?.user as any)?.credits ?? 100
  );
  const [isTimelineOpen, setIsTimelineOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isDeployOpen, setIsDeployOpen] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState("");
  const [error, setError] = useState("");

  const handleSaveTitle = async () => {
    if (!editedTitle.trim() || !project) {
      setIsEditingTitle(false);
      return;
    }
    const clean = editedTitle.trim();
    setProject((prev) => (prev ? { ...prev, title: clean } : prev));
    setIsEditingTitle(false);

    try {
      await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: clean }),
      });
    } catch (err) {
      console.error("Save title error", err);
    }
  };

  const extractCode = (filesJson: string): string => {
    try {
      const parsed = JSON.parse(filesJson);
      return parsed["index.html"] || parsed["App.js"] || filesJson;
    } catch {
      return filesJson;
    }
  };

  const triggerInitialGeneration = useCallback(
    async (proj: ProjectDetail, promptText: string) => {
      setAiGenerating(true);
      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            projectId: proj.id,
            prompt: promptText || proj.title,
          }),
        });

        const data = await res.json();
        if (res.ok && data.success) {
          setCurrentCode(data.code);
          setCurrentVersion(data.version.versionNumber);
          setCredits(data.remainingCredits);
          if (updateSession) updateSession({ credits: data.remainingCredits });

          const resolvedTitle = data.title || proj.title;
          setMessages([
            {
              role: "assistant",
              content: `🎉 Website tayyar ho gayi hai **${resolvedTitle}** ke liye!\n\nAapki running website live generate ho chuki hai. 'Running Page' tab par ya niche button click karke live website test karein. Kisi bhi badlaav ke liye AI Chat me likhein.`,
            },
          ]);

          setProject((prev) =>
            prev
              ? {
                  ...prev,
                  title: resolvedTitle,
                  versions: [data.version, ...prev.versions],
                }
              : prev
          );

          // Auto-switch to preview on mobile so user immediately sees their live running website
          setMobileTab("preview");
        } else {
          setError(data.error || "Failed to generate initial website");
        }
      } catch (err) {
        console.error("Initial generation failed:", err);
        setError("Generation request failed. Please check network connection.");
      } finally {
        setAiGenerating(false);
      }
    },
    [updateSession]
  );

  const loadProject = useCallback(async () => {
    if (!projectId) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/projects/${projectId}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to load project");
        setLoading(false);
        return;
      }

      const proj = data.project as ProjectDetail;
      setProject(proj);
      setMessages(proj.messages || []);

      if (proj.versions && proj.versions.length > 0) {
        const latest = proj.versions[0];
        setCurrentCode(extractCode(latest.filesJson));
        setCurrentVersion(latest.versionNumber);
      } else {
        const promptToUse = initialPromptFromUrl || proj.description || proj.title;
        triggerInitialGeneration(proj, promptToUse);
      }
    } catch (err) {
      console.error("Error loading project:", err);
      setError("Failed to load project details.");
    } finally {
      setLoading(false);
    }
  }, [projectId, initialPromptFromUrl, triggerInitialGeneration]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const handleSendMessage = async (msgContent: string) => {
    if (!project || aiGenerating) return;
    setAiGenerating(true);

    setMessages((prev) => [...prev, { role: "user", content: msgContent }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: project.id,
          message: msgContent,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setCurrentCode(data.code);
        setCurrentVersion(data.version.versionNumber);
        setCredits(data.remainingCredits);
        if (updateSession) updateSession({ credits: data.remainingCredits });

        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply },
        ]);

        setProject((prev) =>
          prev
            ? {
                ...prev,
                ...(data.updatedTitle ? { title: data.updatedTitle } : {}),
                versions: [data.version, ...prev.versions],
              }
            : prev
        );

        // Auto-switch to preview on mobile so the user sees their live changes instantly
        setMobileTab("preview");
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: `⚠️ Error: ${data.error || "Could not apply changes. Please try again."}`,
          },
        ]);
      }
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "⚠️ Network error. Please try again." },
      ]);
    } finally {
      setAiGenerating(false);
    }
  };

  const handleRollback = async (versionId: string) => {
    if (!project || aiGenerating) return;
    setAiGenerating(true);
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "rollback",
          versionId,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setCurrentCode(extractCode(data.version.filesJson));
        setCurrentVersion(data.version.versionNumber);
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.message },
        ]);
        setProject((prev) =>
          prev
            ? {
                ...prev,
                ...(data.updatedTitle ? { title: data.updatedTitle } : {}),
                versions: [data.version, ...prev.versions],
              }
            : prev
        );

        // Auto-switch to preview on mobile so the user sees their live changes instantly
        setMobileTab("preview");
        setIsTimelineOpen(false);
      }
    } catch (err) {
      console.error("Rollback failed:", err);
    } finally {
      setAiGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07080c] flex flex-col items-center justify-center text-white space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-purple-500" />
        <h2 className="text-base font-medium">Opening AI Builder Studio...</h2>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#07080c] text-gray-100 overflow-hidden">
      {/* Top Navbar */}
      <header className="h-14 border-b border-gray-800/90 bg-[#0a0c13] px-3 sm:px-4 flex items-center justify-between flex-shrink-0 z-30 gap-2">
        {/* Left: Back & Project Title */}
        <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1 md:flex-initial">
          <Link
            href="/dashboard"
            className="p-1.5 sm:p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors flex-shrink-0"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex items-center space-x-1.5 sm:space-x-2 min-w-0">
            {isEditingTitle ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveTitle();
                }}
                className="flex items-center gap-1.5 min-w-0"
              >
                <input
                  type="text"
                  autoFocus
                  maxLength={60}
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  onBlur={handleSaveTitle}
                  className="bg-gray-800 text-white text-xs font-semibold rounded-lg px-2 py-1 border border-purple-500 focus:outline-none w-28 sm:w-44"
                />
                <button
                  type="submit"
                  className="p-1 text-green-400 hover:text-green-300 flex-shrink-0"
                  title="Save title"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <div
                onClick={() => {
                  setEditedTitle(project?.title || "");
                  setIsEditingTitle(true);
                }}
                className="flex items-center space-x-1.5 cursor-pointer group/title min-w-0"
                title="Click to rename project"
              >
                <span className="font-bold text-xs sm:text-sm text-white tracking-tight truncate max-w-[130px] sm:max-w-[200px] md:max-w-xs group-hover/title:text-purple-300 transition-colors">
                  {project?.title || "AI Website"}
                </span>
                <Pencil className="w-3 h-3 text-gray-500 group-hover/title:text-purple-400 opacity-60 group-hover/title:opacity-100 transition-all flex-shrink-0" />
              </div>
            )}
            <span className="px-1.5 py-0.5 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-300 text-[10px] font-bold flex-shrink-0">
              v{currentVersion}
            </span>
          </div>
        </div>

        {/* Center: 3-Way Layout Switcher (Desktop Only: Preview vs Split vs Code) */}
        <div className="hidden md:flex items-center bg-gray-900/90 p-1 rounded-xl border border-gray-800 space-x-1">
          <button
            onClick={() => setViewMode("preview")}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              viewMode === "preview"
                ? "bg-purple-600 text-white shadow-sm"
                : "text-gray-400 hover:text-white"
            }`}
            title="Full Preview Mode"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
          <button
            onClick={() => setViewMode("split")}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              viewMode === "split"
                ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/20"
                : "text-purple-400 hover:text-white"
            }`}
            title="Dual Split View (Live Code + Preview side by side)"
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span>⚡ Dual Split</span>
          </button>
          <button
            onClick={() => setViewMode("code")}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              viewMode === "code"
                ? "bg-purple-600 text-white shadow-sm"
                : "text-gray-400 hover:text-white"
            }`}
            title="Full Code Inspector"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Code</span>
          </button>
        </div>

        {/* Right: Actions, Deploy, Export & Credits */}
        <div className="flex items-center space-x-1.5 sm:space-x-2.5 flex-shrink-0">
          <button
            onClick={() => setIsTimelineOpen(true)}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 hover:text-white text-xs font-medium transition-colors"
            title="Version History & Rollback"
          >
            <History className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline ml-1.5">History</span>
          </button>

          <button
            onClick={() => setIsExportOpen(true)}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 hover:text-white text-xs font-medium transition-colors"
            title="Download ZIP Archive"
          >
            <Download className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline ml-1.5">Export</span>
          </button>

          <button
            onClick={() => setIsDeployOpen(true)}
            className="flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-purple-600/30 transition-all hover:scale-105"
            title="Deploy Live Website & Generate QR Code"
          >
            <Rocket className="w-3.5 h-3.5 animate-pulse" />
            <span className="hidden sm:inline">Deploy</span>
          </button>

          <div className="flex items-center space-x-1 px-2 sm:px-2.5 py-1 bg-purple-950/40 border border-purple-500/30 rounded-full text-purple-300 text-xs font-semibold">
            <Zap className="w-3.5 h-3.5 fill-purple-400 text-purple-400" />
            <span>{credits}</span>
          </div>
        </div>
      </header>

      {/* Mobile Sub-Header: Segmented Tab Bar (Chat vs Live Preview vs Code) */}
      <div className="flex md:hidden items-center justify-around bg-[#0c0e17] border-b border-gray-800 px-2 py-1.5 flex-shrink-0 z-20 gap-1.5">
        <button
          onClick={() => setMobileTab("chat")}
          className={`flex-1 flex items-center justify-center space-x-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
            mobileTab === "chat"
              ? "bg-purple-600 text-white shadow-md shadow-purple-900/40"
              : "text-gray-400 hover:text-white bg-gray-900/40"
          }`}
        >
          <span>💬</span>
          <span>AI Chat</span>
        </button>
        <button
          onClick={() => setMobileTab("preview")}
          className={`flex-[1.2] flex items-center justify-center space-x-1.5 py-2 rounded-xl text-xs font-bold transition-all relative ${
            mobileTab === "preview"
              ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-900/40"
              : "text-purple-300 hover:text-white bg-purple-950/40 border border-purple-500/20"
          }`}
        >
          {aiGenerating ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-300" />
              <span>Generating...</span>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>👁️ Running Page</span>
            </>
          )}
        </button>
        <button
          onClick={() => setMobileTab("code")}
          className={`flex-[0.7] flex items-center justify-center space-x-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
            mobileTab === "code"
              ? "bg-purple-600 text-white shadow-md shadow-purple-900/40"
              : "text-gray-400 hover:text-white bg-gray-900/40"
          }`}
        >
          <span>💻</span>
          <span>Code</span>
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-500/10 border-b border-red-500/30 text-red-300 text-xs px-4 py-2 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => setError("")}
            className="text-gray-400 hover:text-white text-xs font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Responsive Workspace */}
      <div className="flex-1 overflow-hidden relative">
        {/* Desktop Layout: Split or Dedicated */}
        <div className="hidden md:flex h-full w-full overflow-hidden">
          {/* Left: Chat Panel */}
          <ChatPanel
            messages={messages}
            onSendMessage={handleSendMessage}
            loading={aiGenerating}
            credits={credits}
          />

          {/* Right Area: ViewMode */}
          {viewMode === "preview" && (
            <div className="flex-1 flex flex-col h-full overflow-hidden">
              <PreviewFrame htmlCode={currentCode} loading={aiGenerating && !currentCode} />
            </div>
          )}

          {viewMode === "code" && (
            <div className="flex-1 flex flex-col h-full overflow-hidden">
              <CodeViewer code={currentCode} filename="index.html" />
            </div>
          )}

          {viewMode === "split" && (
            <div className="flex-1 flex flex-row h-full overflow-hidden">
              <div className="w-1/2 h-full overflow-hidden border-r border-gray-800">
                <CodeViewer code={currentCode} filename="index.html" isSplitView={true} />
              </div>
              <div className="w-1/2 h-full overflow-hidden">
                <PreviewFrame htmlCode={currentCode} loading={aiGenerating && !currentCode} />
              </div>
            </div>
          )}
        </div>

        {/* Mobile Layout: Full-Screen Dedicated View Based on Selected Tab */}
        <div className="flex md:hidden h-full w-full overflow-hidden relative">
          {mobileTab === "chat" && (
            <div className="w-full h-full flex flex-col overflow-hidden relative">
              <ChatPanel
                messages={messages}
                onSendMessage={handleSendMessage}
                loading={aiGenerating}
                credits={credits}
                onViewPreview={() => setMobileTab("preview")}
              />
            </div>
          )}

          {mobileTab === "preview" && (
            <div className="w-full h-full flex flex-col overflow-hidden relative">
              <PreviewFrame htmlCode={currentCode} loading={aiGenerating && !currentCode} />
              {/* Quick Floating Action Bar to Jump Back to Chat */}
              <div className="absolute bottom-5 left-0 right-0 z-40 flex justify-center px-4 pointer-events-none">
                <button
                  onClick={() => setMobileTab("chat")}
                  className="pointer-events-auto flex items-center space-x-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold shadow-2xl shadow-purple-950 border border-purple-400/40 hover:scale-105 active:scale-95 transition-all"
                >
                  <span>💬</span>
                  <span>AI Chat / Edit Website</span>
                </button>
              </div>
            </div>
          )}

          {mobileTab === "code" && (
            <div className="w-full h-full flex flex-col overflow-hidden">
              <CodeViewer code={currentCode} filename="index.html" />
            </div>
          )}
        </div>
      </div>

      {/* Version Timeline Drawer */}
      <VersionTimeline
        isOpen={isTimelineOpen}
        onClose={() => setIsTimelineOpen(false)}
        versions={project?.versions || []}
        currentVersionNumber={currentVersion}
        onRollback={handleRollback}
        loading={aiGenerating}
      />

      {/* Export ZIP Modal */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        projectTitle={project?.title || "MyWebsite"}
        code={currentCode}
      />

      {/* Deploy Live Modal */}
      <DeployModal
        isOpen={isDeployOpen}
        onClose={() => setIsDeployOpen(false)}
        projectTitle={project?.title || "MyWebsite"}
        projectId={projectId}
      />
    </div>
  );
}

export default function BuilderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#07080c] flex flex-col items-center justify-center text-white space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-purple-500" />
          <h2 className="text-base font-medium">Loading Builder Studio...</h2>
        </div>
      }
    >
      <BuilderContent />
    </Suspense>
  );
}
