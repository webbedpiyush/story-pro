import DirectorChat from "@/components/director-chat/DirectorChat";
import StoryCanvas from "@/components/story-canvas/StoryCanvas";

export default function Home() {
  return (
    <main className="h-screen w-full bg-[#ece9dd] p-3">
      <div className="flex h-full overflow-hidden rounded-2xl border border-zinc-300 bg-[#f6f4ed]">
        <DirectorChat />
        <div className="flex-1">
          <StoryCanvas />
        </div>
      </div>
    </main>
  );
}
