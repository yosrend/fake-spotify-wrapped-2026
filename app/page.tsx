"use client";
import Editor from "@/components/Editor";
import { StoreProvider } from "@/lib/store";

export default function Page() {
  return (
    <StoreProvider>
      <Editor />
    </StoreProvider>
  );
}
