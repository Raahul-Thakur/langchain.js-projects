const SpeechRecognitionCtor = window.SpeechRecognition ?? window.webkitSpeechRecognition;

export function isSpeechRecognitionSupported(): boolean {
  return typeof SpeechRecognitionCtor !== "undefined";
}

export function transcribeOnce(language = "en-US"): Promise<string> {
  if (!SpeechRecognitionCtor) {
    return Promise.reject(new Error("Speech recognition is not supported in this browser."));
  }

  return new Promise((resolve, reject) => {
    const recognizer = new SpeechRecognitionCtor();
    recognizer.lang = language;
    recognizer.continuous = false;
    recognizer.interimResults = false;
    recognizer.maxAlternatives = 1;

    let settled = false;

    recognizer.onerror = (event) => {
      if (settled) {
        return;
      }
      settled = true;
      reject(new Error(`Speech recognition error: ${event.error}`));
    };

    recognizer.onresult = (event) => {
      if (settled) {
        return;
      }
      const transcript = event.results[0]?.[0]?.transcript?.trim() ?? "";
      if (!transcript) {
        settled = true;
        reject(new Error("No speech detected. Please try again."));
        return;
      }
      settled = true;
      resolve(transcript);
      recognizer.stop();
    };

    recognizer.onend = () => {
      if (!settled) {
        settled = true;
        reject(new Error("Listening stopped before speech was captured."));
      }
    };

    recognizer.start();
  });
}

export function speakText(text: string, options?: { rate?: number; pitch?: number; lang?: string }): Promise<void> {
  if (typeof window.speechSynthesis === "undefined") {
    return Promise.reject(new Error("Speech synthesis is not supported in this browser."));
  }

  return new Promise((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = options?.rate ?? 1;
    utterance.pitch = options?.pitch ?? 1;
    utterance.lang = options?.lang ?? "en-US";

    utterance.onend = () => resolve();
    utterance.onerror = () => reject(new Error("Text-to-speech failed."));

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  });
}

export function stopSpeaking(): void {
  if (typeof window.speechSynthesis !== "undefined") {
    window.speechSynthesis.cancel();
  }
}