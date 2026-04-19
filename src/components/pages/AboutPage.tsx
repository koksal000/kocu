'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "../Logo";

export function AboutPage() {
  return (
    <div className="p-4 lg:p-6 flex justify-center items-start">
      <Card className="w-full max-w-3xl">
        <CardHeader className="text-center">
            <Logo className="h-16 w-16 mx-auto" />
            <CardTitle className="text-3xl font-headline mt-4">CodeCrafter AI</CardTitle>
            <p className="text-muted-foreground">AI-Powered HTML Code Generation & Collaboration</p>
        </CardHeader>
        <CardContent className="prose prose-invert prose-p:text-foreground/80 prose-headings:text-foreground mx-auto">
            <p>
              CodeCrafter AI is a powerful, all-in-one tool designed for rapid web application development, 
              powered by Google's Gemini AI. Whether you're a seasoned developer or just starting, 
              CodeCrafter AI accelerates your workflow from a simple idea to a complete, single-file HTML application.
            </p>
            
            <h3 className="font-headline">Core Features</h3>
            <ul>
                <li><strong>AI Code Generation:</strong> Instantly generate HTML, CSS, and JavaScript from a natural language prompt.</li>
                <li><strong>Intelligent Prompt Refinement:</strong> Let AI enhance your simple ideas into detailed prompts for better results.</li>
                <li><strong>Live Editor & Preview:</strong> See your code come to life in real-time with an interactive editor and live preview pane.</li>
                <li><strong>AI Code Assistant:</strong> Chat with an AI that understands your code. Ask it to make edits, enhance features, or explain concepts.</li>
                <li><strong>Local Project Management:</strong> Save and manage your projects directly in your browser using IndexedDB.</li>
                <li><strong>P2P Collaboration:</strong> (Coming Soon) Share your projects and collaborate with friends in real-time using a secure, peer-to-peer chat.</li>
            </ul>

            <p>
              Built with Next.js, shadcn/ui, and the Genkit framework, CodeCrafter AI is a showcase of modern web technologies 
              and the power of generative AI.
            </p>
        </CardContent>
      </Card>
    </div>
  );
}
