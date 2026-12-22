export const windowsDownload = {
  id: "windows",
  name: "Windows",
  requirement: "Windows 10 & 11 · 64-bit",
  version: "v1.4.26",
  format: ".exe installer",
  filename: "aetheria-ai-Setup-1.4.26.exe",
  href: "https://github.com/GodBoii/AI-OS-website/releases/download/v1.4.26/aetheria-ai-Setup-1.4.26.exe",
};

export const androidDownload = {
  id: "android",
  name: "Android",
  requirement: "Android 6.0 & above · All supported architectures",
  version: "v1.2.2",
  format: "Signed universal APK",
  filename: "aetheria-ai-1.2.2-universal.apk",
  href: "https://github.com/GodBoii/AI-OS-website/releases/download/android-v1.2.2/aetheria-ai-1.2.2-universal.apk",
  releaseHref: "https://github.com/GodBoii/AI-OS-website/releases/tag/android-v1.2.2",
};

export const downloads = [
  windowsDownload,
  {
    id: "linux",
    name: "Linux",
    requirement: "64-bit x86 Linux · Tested on Ubuntu 22.04 (X11)",
    version: "v1.4.25",
    format: "Preview · AppImage",
    href: "https://github.com/GodBoii/AI-OS-website/releases/download/linux-v1.4.25/Aetheria-AI-1.4.25-linux-x64.AppImage",
  },
  androidDownload,
];
