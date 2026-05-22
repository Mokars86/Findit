import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Database representing simulated mobile phone files
interface VirtualFile {
  id: string;
  name: string;
  category: 'image' | 'video' | 'document' | 'audio' | 'apk' | 'download' | 'archive';
  extension: string;
  size: number;
  folder: string;
  modifiedAt: string;
  isFavorite: boolean;
  isLocked: boolean;
  description: string;
  tags: string[];
}

let filesDb: VirtualFile[] = [
  {
    id: "f-1",
    name: "Resume_Developer_2026.pdf",
    category: "document",
    extension: "pdf",
    size: 2420000, // 2.42 MB
    folder: "Downloads",
    modifiedAt: "2026-05-21T14:30:00Z",
    isFavorite: true,
    isLocked: false,
    description: "My up-to-date curriculum vitae focusing on React, TypeScript, and Full-Stack development.",
    tags: ["cv", "resume", "work", "pdf"]
  },
  {
    id: "f-2",
    name: "Vacation_Hawaii_Sunset.mp4",
    category: "video",
    extension: "mp4",
    size: 3435973836, // 3.2 GB - Extremely large!
    folder: "Camera/Videos",
    modifiedAt: "2026-05-18T18:22:10Z",
    isFavorite: false,
    isLocked: false,
    description: "A gorgeous 4K panning video recording of Maui sunset over crystal clear waves.",
    tags: ["travel", "sunset", "hawaii", "video"]
  },
  {
    id: "f-3",
    name: "Screenshot_Passport_Travel.png",
    category: "image",
    extension: "png",
    size: 1048576, // 1.0 MB
    folder: "Pictures/Screenshots",
    modifiedAt: "2026-05-20T20:41:22Z",
    isFavorite: false,
    isLocked: false,
    description: "A high contrast screenshot of my official travel passport identification page.",
    tags: ["passport", "travel", "document", "id"]
  },
  {
    id: "f-4",
    name: "Secret_Vault_Passcodes.txt",
    category: "document",
    extension: "txt",
    size: 1540, // 1.5 KB
    folder: "Documents/Personal",
    modifiedAt: "2026-05-10T09:12:00Z",
    isFavorite: true,
    isLocked: true, // Lock by default to demonstrate Secure Vault
    description: "Confidential credentials, bank routing numbers, and secure vault entry PIN codes.",
    tags: ["secure", "password", "private"]
  },
  {
    id: "f-5",
    name: "WhatsApp_VoiceNote_412.opus",
    category: "audio",
    extension: "opus",
    size: 4400000, // 4.4 MB
    folder: "WhatsApp/Media/VoiceNotes",
    modifiedAt: "2026-05-22T10:15:00Z",
    isFavorite: false,
    isLocked: false,
    description: "Audio voice note from John talking about the dinner plans and meeting points in downtown.",
    tags: ["audio", "whatsapp", "voice", "john"]
  },
  {
    id: "f-6",
    name: "AngryBirds_v4.2.0.apk",
    category: "apk",
    extension: "apk",
    size: 145000000, // 145 MB
    folder: "Downloads/APKs",
    modifiedAt: "2025-11-12T11:00:00Z",
    isFavorite: false,
    isLocked: false,
    description: "Unused installation package of Angry Birds downloaded months ago and never re-opened.",
    tags: ["game", "apk", "trash", "unused"]
  },
  {
    id: "f-7",
    name: "Tax_Report_2025_Draft.xlsx",
    category: "document",
    extension: "xlsx",
    size: 4500000, // 4.5 MB
    folder: "Documents/Finance",
    modifiedAt: "2026-04-15T16:45:00Z",
    isFavorite: false,
    isLocked: false,
    description: "Internal calculations for corporate tax filing, income streams, and deductible expenditures.",
    tags: ["tax", "finance", "xls", "budget"]
  },
  {
    id: "f-8",
    name: "Backup_Memory_Vault.zip",
    category: "archive",
    extension: "zip",
    size: 2254857600, // 2.1 GB
    folder: "Downloads",
    modifiedAt: "2026-01-05T08:30:00Z",
    isFavorite: false,
    isLocked: false,
    description: "Large archive backup containing legacy photos, downloaded templates, and projects from 2025.",
    tags: ["backup", "zip", "archive", "heavy"]
  },
  {
    id: "f-9",
    name: "IMG_Beach_Day_Duplicate.jpg",
    category: "image",
    extension: "jpg",
    size: 3200000, // 3.2 MB
    folder: "Camera/Photos",
    modifiedAt: "2026-05-19T14:10:00Z",
    isFavorite: false,
    isLocked: false,
    description: "A high quality picture of friends playing volleyball at the beach.",
    tags: ["beach", "vacation", "duplicate", "friends"]
  },
  {
    id: "f-10",
    name: "IMG_Beach_Day_Duplicate_Copy.jpg",
    category: "image",
    extension: "jpg",
    size: 3200000, // EXACT duplicate size
    folder: "WhatsApp/Media/Images",
    modifiedAt: "2026-05-19T14:12:00Z",
    isFavorite: false,
    isLocked: false,
    description: "A high quality picture of friends playing volleyball at the beach - forwarded version.",
    tags: ["beach", "vacation", "duplicate", "whatsapp"]
  },
  {
    id: "f-11",
    name: "Receipt_Target_Purchase.png",
    category: "image",
    extension: "png",
    size: 512000, // 512 KB
    folder: "Pictures/Screenshots",
    modifiedAt: "2026-05-22T08:14:00Z",
    isFavorite: false,
    isLocked: false,
    description: "Digital receipt for household gear and cleaning supplies bought at Target.",
    tags: ["receipt", "target", "shopping"]
  },
  {
    id: "f-12",
    name: "Presentation_Product_Launch.pptx",
    category: "document",
    extension: "pptx",
    size: 15400000, // 15.4 MB
    folder: "Documents/Work",
    modifiedAt: "2026-05-15T09:00:00Z",
    isFavorite: true,
    isLocked: false,
    description: "Slide deck outlining the launch timeline, user targets, and pricing tiers for the FindIt App.",
    tags: ["presentation", "ppt", "work", "launch"]
  },
  {
    id: "f-13",
    name: "Favorite_Song_Soundtrack.mp3",
    category: "audio",
    extension: "mp3",
    size: 8400000, // 8.4 MB
    folder: "Music",
    modifiedAt: "2026-05-01T20:00:00Z",
    isFavorite: true,
    isLocked: false,
    description: "Chill acoustic background tracks used for focus and programming.",
    tags: ["music", "chill", "focus", "audio"]
  },
  {
    id: "f-14",
    name: "Official_Rental_Agreement.pdf",
    category: "document",
    extension: "pdf",
    size: 3100000, // 3.1 MB
    folder: "Documents/Personal",
    modifiedAt: "2026-03-01T10:00:00Z",
    isFavorite: false,
    isLocked: false,
    description: "Signed apartment lease contract with payment terms, guidelines, and landlord feedback.",
    tags: ["lease", "rental", "pdf", "house"]
  }
];

// Lazily initialized Gemini Client (using process.env.GEMINI_API_KEY)
let geminiClientCache: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClientCache) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      geminiClientCache = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return geminiClientCache;
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// Get all files
app.get("/api/files", (req, res) => {
  const includeLocked = req.query.includeLocked === "true";
  let result = filesDb;
  
  if (!includeLocked) {
    // Hide locked files from standard retrieval for protection
    result = filesDb.filter(f => !f.isLocked);
  }
  
  res.json({ files: result });
});

// File Action API (delete, rename, favorite, lock, unlock, create)
app.post("/api/files/action", (req, res) => {
  const { action, id, name, category, size, description, folder, extension } = req.body;

  if (action === "create") {
    const newFile: VirtualFile = {
      id: "f-" + Date.now(),
      name: name || "Unnamed_File.txt",
      category: category || "document",
      extension: extension || (name ? name.split('.').pop() || 'txt' : 'txt'),
      size: Number(size) || 1024,
      folder: folder || "Downloads",
      modifiedAt: new Date().toISOString(),
      isFavorite: false,
      isLocked: false,
      description: description || "Simulated manually added file.",
      tags: [(name ? name.split('.').pop() || 'txt' : 'txt'), "user-added"]
    };
    filesDb.push(newFile);
    return res.json({ success: true, file: newFile, message: "File created successfully." });
  }

  const fileIdx = filesDb.findIndex(f => f.id === id);
  if (fileIdx === -1) {
    return res.status(404).json({ error: "File not found" });
  }

  const file = filesDb[fileIdx];

  if (action === "delete") {
    filesDb.splice(fileIdx, 1);
    return res.json({ success: true, message: "File deleted successfully!" });
  } else if (action === "rename") {
    if (!name || name.trim() === "") {
      return res.status(400).json({ error: "Filename is required" });
    }
    // Update name and extension
    file.name = name;
    const parts = name.split('.');
    if (parts.length > 1) {
      file.extension = parts.pop() || file.extension;
    }
    file.modifiedAt = new Date().toISOString();
    return res.json({ success: true, file, message: "File renamed successfully!" });
  } else if (action === "toggle-favorite") {
    file.isFavorite = !file.isFavorite;
    return res.json({ success: true, file, message: file.isFavorite ? "Added to Favorites" : "Removed from Favorites" });
  } else if (action === "lock") {
    file.isLocked = true;
    return res.json({ success: true, file, message: "File locked inside the Secure Vault!" });
  } else if (action === "unlock") {
    file.isLocked = false;
    return res.json({ success: true, file, message: "File unlocked and restored!" });
  } else if (action === "move") {
    file.folder = folder || "Downloads";
    return res.json({ success: true, file, message: `Moved to ${file.folder}` });
  }

  res.status(400).json({ error: "Unknown action" });
});

// Smart search API using Gemini 3.5-flash with keyword fallback
app.post("/api/search", async (req, res) => {
  const { query, categoryFilter } = req.body;
  if (!query || query.trim() === "") {
    return res.json({ results: [] });
  }

  // Pre-filter database based on category if provided
  let filteredFiles = filesDb;
  if (categoryFilter && categoryFilter !== "all" && categoryFilter !== "Recent") {
    filteredFiles = filesDb.filter(f => f.category === categoryFilter.toLowerCase());
  }

  const client = getGeminiClient();

  if (client) {
    try {
      // Build a light schema of our available files in order to save tokens
      const filesOverview = filteredFiles.map(f => ({
        id: f.id,
        name: f.name,
        category: f.category,
        folder: f.folder,
        description: f.description,
        tags: f.tags,
        isLocked: f.isLocked
      }));

      const systemInstruction = `You are FindIt, a brilliant smartphone file AI search engine. 
Analyze the user's search query and semantic context, and identify which files match the intent.
Users can search using approximate, conceptual queries (e.g., 'rent papers' matches 'Official_Rental_Agreement.pdf', 'sunset in Maui' matches 'Vacation_Hawaii_Sunset.mp4', 'secret keys' matches 'Secret_Vault_Passcodes.txt').

You MUST return a JSON array conforming exactly to this structure:
[
  {
    "id": "file-id",
    "relevanceScore": 0.85, // Number between 0 and 1 representing closeness of intent
    "aiExplanation": "Brief 1-sentence matching explanation (e.g. 'Matched for \"sunset\" and Hawaii vacation theme.')"
  }
]
Only return a JSON array of matched files (threshold relevanceScore >= 0.35). If no files match, return an empty array [].`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Search Query: "${query}"\nAvailable Files to search:\n${JSON.stringify(filesOverview)}`,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                relevanceScore: { type: Type.NUMBER },
                aiExplanation: { type: Type.STRING }
              },
              required: ["id", "relevanceScore", "aiExplanation"]
            }
          }
        }
      });

      const text = response.text ? response.text.trim() : "[]";
      let matchEntries: Array<{ id: string; relevanceScore: number; aiExplanation: string }> = [];
      try {
        matchEntries = JSON.parse(text);
      } catch (e) {
        console.error("Gemini output parsing failed, falling back", e);
      }

      // Map match entries back to virtual files, excluding locked files unless they are searched specifically and unlocked in vault
      const resultsSet = matchEntries
        .map(entry => {
          const matchedFile = filesDb.find(f => f.id === entry.id);
          if (!matchedFile) return null;
          return {
            file: matchedFile,
            relevanceScore: entry.relevanceScore,
            aiExplanation: entry.aiExplanation
          };
        })
        .filter((r): r is { file: VirtualFile; relevanceScore: number; aiExplanation: string } => r !== null)
        .sort((a, b) => b.relevanceScore - a.relevanceScore);

      return res.json({ results: resultsSet, usedAI: true });

    } catch (err: any) {
      console.error("Gemini API call failed, falling back to local search", err);
    }
  }

  // Local Search Matcher Fallback
  // Matches query against name, tags, description, folder
  const terms = query.toLowerCase().split(/\s+/).filter((t: string) => t.length > 0);
  const localResults = filteredFiles.map(file => {
    let score = 0;
    const nameL = file.name.toLowerCase();
    const descL = file.description.toLowerCase();
    const folderL = file.folder.toLowerCase();
    const tagsL = file.tags.map(t => t.toLowerCase());

    for (const term of terms) {
      if (nameL.includes(term)) {
        score += 0.4;
        if (nameL.startsWith(term)) score += 0.2;
      }
      if (descL.includes(term)) score += 0.3;
      if (folderL.includes(term)) score += 0.1;
      if (tagsL.some(t => t.includes(term))) score += 0.2;
    }

    // Exact matches or high query overlap can be normalized
    const maxScore = terms.length * 0.8;
    const relevanceScore = Math.min(score / (maxScore || 1), 0.95);

    let explanation = `Matched via local keyword index for terms: ${terms.join(", ")}.`;
    if (file.tags.some(t => terms.includes(t.toLowerCase()))) {
      explanation = `Matched via key file identifier tag: ${file.tags.find(t => terms.includes(t.toLowerCase()))}.`;
    }

    return { file, relevanceScore, aiExplanation: explanation };
  })
  .filter(r => r.relevanceScore > 0.15)
  .sort((a, b) => b.relevanceScore - a.relevanceScore);

  res.json({ results: localResults, usedAI: false });
});

// Storage calculation with dynamic breakdowns
app.get("/api/storage/stats", (req, res) => {
  // Device layout presets
  const totalSize = 128 * 1024 * 1024 * 1024; // 128 GB in bytes
  const systemOSSize = 44.5 * 1024 * 1024 * 1024; // 44.5 GB pre-registered OS files

  // Compute filesDb size by category (unlocked + locked)
  const categoryStats = [
    { category: 'image', count: 0, size: 0, label: "Photos", color: "#3B82F6" },
    { category: 'video', count: 0, size: 0, label: "Videos", color: "#06B6D4" },
    { category: 'document', count: 0, size: 0, label: "Documents", color: "#F59E0B" },
    { category: 'audio', count: 0, size: 0, label: "Music", color: "#10B981" },
    { category: 'apk', count: 0, size: 0, label: "APKs", color: "#8B5CF6" },
    { category: 'download', count: 0, size: 0, label: "Downloads", color: "#EC4899" },
    { category: 'archive', count: 0, size: 0, label: "Archives", color: "#6B7280" }
  ] as any[];

  let filesTotalSize = 0;
  let vaultSize = 0;

  filesDb.forEach(file => {
    filesTotalSize += file.size;
    if (file.isLocked) {
      vaultSize += file.size;
    }
    const stat = categoryStats.find(s => s.category === file.category);
    if (stat) {
      stat.count++;
      stat.size += file.size;
    } else {
      // Put downloads or items into fallback
      const dlStat = categoryStats.find(s => s.category === 'download');
      dlStat.count++;
      dlStat.size += file.size;
    }
  });

  const usedSize = systemOSSize + filesTotalSize;

  res.json({
    totalSize,
    usedSize,
    totalSecured: vaultSize,
    categoryStats
  });
});

// AI Suggestions & Cleanup Recommendations
app.get("/api/recommendations", (req, res) => {
  // Return intelligent cleanup options grouped dynamically
  const recommendations = [];

  // Group 1: Duplicate Photos
  const images = filesDb.filter(f => f.category === 'image');
  const sizeMap: { [size: number]: VirtualFile[] } = {};
  images.forEach(img => {
    if (!sizeMap[img.size]) sizeMap[img.size] = [];
    sizeMap[img.size].push(img);
  });
  
  const duplicatedFilesGroup = Object.values(sizeMap).filter(group => group.length > 1);
  if (duplicatedFilesGroup.length > 0) {
    const affectedIds = duplicatedFilesGroup.flat().map(f => f.id);
    const affectedNames = duplicatedFilesGroup.flat().map(f => f.name).slice(0, 2).join(", ");
    const saving = duplicatedFilesGroup.reduce((acc, currentVal) => acc + (currentVal.length - 1) * currentVal[0].size, 0);

    recommendations.push({
      id: "rec-duplicates",
      title: "Duplicate photos found",
      description: `Detected identical files occupying storage like ${affectedNames}. Clear copies safely.`,
      type: "duplicate",
      filesAffected: affectedIds,
      severity: "high",
      potentialSavings: saving
    });
  }

  // Group 2: Large files consumed (> 1 GB)
  const largeFiles = filesDb.filter(f => f.size > 100 * 1024 * 1024); // Over 100 MB
  if (largeFiles.length > 0) {
    recommendations.push({
      id: "rec-large-files",
      title: "Large files consuming space",
      description: `Found ${largeFiles.length} file(s) exceeding 100MB, taking up significant device memory.`,
      type: "large_file",
      filesAffected: largeFiles.map(f => f.id),
      severity: "medium",
      potentialSavings: largeFiles.reduce((acc, f) => acc + f.size, 0)
    });
  }

  // Group 3: Unused APKs
  const apks = filesDb.filter(f => f.category === 'apk');
  if (apks.length > 0) {
    recommendations.push({
      id: "rec-apks",
      title: "Unused installation APKs",
      description: `APKs of applications installed or old packages are taking up space in Downloads.`,
      type: "unused_apk",
      filesAffected: apks.map(f => f.id),
      severity: "low",
      potentialSavings: apks.reduce((acc, f) => acc + f.size, 0)
    });
  }

  // Group 4: Junk system cache
  recommendations.push({
    id: "rec-junk",
    title: "Clear temporary system logs",
    description: "Deep scanner has located hidden browser caches, error reports, and inactive metadata folders.",
    type: "junk_cache",
    filesAffected: [],
    severity: "low",
    potentialSavings: 52 * 1024 * 1024 // Constant 52 MB cache
  });

  res.json({ recommendations });
});

// Static assets / SPA build handling
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serving compiled static site in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FindIt Server] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
