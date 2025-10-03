"use client";

import { useState } from "react";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger,
  PageContainer, 
  PageHeader,
  PageTitle,
  PageDescription,
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  EnhancedStatusDisplay,
  AIMultiModalGeneration,
  Card,
  CardContent,
  CardHeader as CardHeaderUI,
  CardTitle,
  Badge
} from "@/components/ui";
import { enhancedVideoAPI } from "@/lib/enhanced-api";
import MyVideosPage from "@/app/my-videos/page";
import { Sparkles, PlayCircle, Video as VideoIcon, Layers } from "lucide-react";
import { LazyVideoGenerationInterface } from "@/components/common/LazyLoader";

export default function VideoHubPage() {
  // Local state for the Agent Runner section
  const [tab, setTab] = useState("enhanced");
  const [agentName, setAgentName] = useState("video_system_orchestrator");
  const [prompt, setPrompt] = useState("");
  const [runId, setRunId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAgentRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setRunId("");

    try {
      const response = await enhancedVideoAPI.runAgent(agentName, prompt);
      setRunId(response.run_id);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageContainer>
      <div className="flex flex-col gap-8">
        <PageHeader className="mt-2">
          <PageTitle>Video Hub</PageTitle>
          <PageDescription>
            Generate, orchestrate, and manage AI videos in one place. Switch between agent runs,
            enhanced generation, and your library with live status updates.
          </PageDescription>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="bg-purple-500/20 text-purple-200"><Sparkles className="w-4 h-4 mr-1" /> ADK Orchestrated</Badge>
            <Badge variant="secondary" className="bg-blue-500/20 text-blue-200"><Layers className="w-4 h-4 mr-1" /> Live Status</Badge>
            <Badge variant="secondary" className="bg-emerald-500/20 text-emerald-200"><VideoIcon className="w-4 h-4 mr-1" /> Video Pipeline</Badge>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button onClick={() => setTab("agent")} size="sm" className="gap-2">
              <Sparkles className="w-4 h-4" /> Agent Runner
            </Button>
            <Button onClick={() => setTab("enhanced")} size="sm" variant="secondary" className="gap-2">
              <PlayCircle className="w-4 h-4" /> Enhanced Generator
            </Button>
            <Button onClick={() => setTab("my-videos")} size="sm" variant="ghost" className="gap-2">
              <VideoIcon className="w-4 h-4" /> My Videos
            </Button>
          </div>
        </PageHeader>

        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="w-full grid grid-cols-3 bg-white/5 rounded-lg p-1">
            <TabsTrigger value="enhanced">Enhanced Video</TabsTrigger>
            <TabsTrigger value="my-videos">My Videos</TabsTrigger>
            <TabsTrigger value="ai-assist">AI Assistance</TabsTrigger>
          </TabsList>

          <TabsContent value="enhanced" className="mt-4">
            <LazyVideoGenerationInterface />
          </TabsContent>

          <TabsContent value="my-videos" className="mt-4">
            <MyVideosPage />
          </TabsContent>

          <TabsContent value="ai-assist" className="mt-4">
            <AIMultiModalGeneration />
          </TabsContent>
        </Tabs>
      </div>
    </PageContainer>
  );
}
