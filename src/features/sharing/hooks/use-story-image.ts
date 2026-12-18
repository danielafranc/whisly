"use client";

import { useEffect, useState } from "react";
import { fetchStoryImage } from "../lib/share-story";

export type StoryImage = { status: "loading" } | { status: "error" } | { status: "ready"; file: File; url: string };

export function useStoryImage(shareId: string) {
  const [attempt, setAttempt] = useState(0);
  const [image, setImage] = useState<StoryImage>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    let url: string | undefined;

    fetchStoryImage(shareId, controller.signal).then(
      (file) => {
        if (controller.signal.aborted) return;
        url = URL.createObjectURL(file);
        setImage({ status: "ready", file, url });
      },
      () => {
        if (!controller.signal.aborted) setImage({ status: "error" });
      },
    );

    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [shareId, attempt]);

  function retry() {
    setImage({ status: "loading" });
    setAttempt((n) => n + 1);
  }

  return { image, retry };
}
