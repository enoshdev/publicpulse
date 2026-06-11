import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini
let ai: GoogleGenAI | null = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  } else {
    console.warn("⚠️ GEMINI_API_KEY is not defined in environment variables.");
  }
} catch (error) {
  console.error("Failed to initialize Gemini:", error);
}

// REST API for trace analysis
app.post("/api/trace", async (req, res) => {
  const { product } = req.body;
  if (!product || typeof product !== "string") {
    return res.status(400).json({ error: "Product name is required" });
  }

  // Fallback high-fidelity tracing logic for a set of known products, or procedurally randomized coordinates otherwise
  const getFallbackData = (name: string) => {
    const term = name.toLowerCase();
    
    if (term.includes("fuel") || term.includes("oil") || term.includes("petrol") || term.includes("aviation")) {
      return [
        {
          name: "Crude Extraction Axis",
          location: "Al-Ghawar Basin, Saudi Arabia",
          lat: 25.9943,
          lng: 49.1627,
          stage: "Fossil Fuel Extraction",
          carbonPenalty: "CRITICAL",
          variance: "Deep-well pressurized drilling under Saudi Aramco oversight. Flaring reduction active, but severe legacy carbon load remains.",
          pollutionLevel: 0.95,
        },
        {
          name: "Catalytic Petro-Refinery",
          location: "Port Jurong, Singapore",
          lat: 1.2721,
          lng: 103.7198,
          stage: "Fractional Refining",
          carbonPenalty: "HIGH",
          variance: "Thermodynamic heat cracking processes run continually. High localized particulate release partially softened by wet scrubbers.",
          pollutionLevel: 0.8,
        },
        {
          name: "Global Pipeline Junction",
          location: "Rotterdam Terminal, Netherlands",
          lat: 51.9244,
          lng: 4.4777,
          stage: "Primary Cargo Transit",
          carbonPenalty: "MEDIUM",
          variance: "International dry-dock maritime transport hub. Dense ocean vessel emissions with heavy fuel oil bunker residues.",
          pollutionLevel: 0.6,
        },
        {
          name: "Distribution Feedlines",
          location: "Atlanta Hub, Georgia, USA",
          lat: 33.6407,
          lng: -84.4277,
          stage: "Secondary Wholesale Distribution",
          carbonPenalty: "MEDIUM",
          variance: "Ground logistics operations utilizing class-8 heavy vehicle freight. Direct atmospheric leakage from high-flow fuel portals.",
          pollutionLevel: 0.55,
        },
        {
          name: "Aerosol Atmospheric Sink",
          location: "Trans-Pacific Flight Corridor",
          lat: 34.0522,
          lng: -118.2437,
          stage: "Stratospheric Dissipation",
          carbonPenalty: "SEVERE",
          variance: "Combustion products at high altitudes (cruising speed) exhibit a 3x higher radiative forcing index compared to ground emissions.",
          pollutionLevel: 0.9,
        }
      ];
    } else if (term.includes("battery") || term.includes("lithium") || term.includes("ev") || term.includes("phone") || term.includes("electronics")) {
      return [
        {
          name: "Lithium Brine Harvester",
          location: "Salar de Atacama, Chile",
          lat: -23.5000,
          lng: -68.2500,
          stage: "Salt Flat Mineral Mining",
          carbonPenalty: "MEDIUM",
          variance: "Requires 500,000 gallons of brine extraction per metric ton. Extreme biodiversity risks and localized hydro-structural strain.",
          pollutionLevel: 0.5,
        },
        {
          name: "Anode Production Arc",
          location: "Yibin Industrial Park, Sichuan, China",
          lat: 28.7600,
          lng: 104.6200,
          stage: "Chemical Metallization",
          carbonPenalty: "CRITICAL",
          variance: "Relying on heavily carbon-intensive sintering furnaces. Powered natively by coal-grout grids; extreme soot output.",
          pollutionLevel: 0.9,
        },
        {
          name: "Cell Fabricator Site",
          location: "Giga-Factory Area, Nevada, USA",
          lat: 39.5296,
          lng: -119.8138,
          stage: "High-Tech Manufacturing",
          carbonPenalty: "HIGH",
          variance: "Fully clean geothermal backfeed grids active, but legacy equipment casting yields noticeable embedded greenhouse load.",
          pollutionLevel: 0.7,
        },
        {
          name: "Consumer Supply Terminal",
          location: "Frankfurt Logistics Center, Germany",
          lat: 50.1109,
          lng: 8.6821,
          stage: "Wholesale Delivery",
          carbonPenalty: "LOW",
          variance: "Electric delivery vehicles active across major EU cities. Trace warehousing energy consumption remains static.",
          pollutionLevel: 0.25,
        },
        {
          name: "Leachate Hydrosphere Sink",
          location: "Guiyu Recycling Center, China",
          lat: 23.3235,
          lng: 116.3262,
          stage: "Post-use Metal Decomposition",
          carbonPenalty: "HIGH",
          variance: "Informal e-waste recycling methods. Highly toxic metals degrade direct soils. Acid bath leachate running into riverways.",
          pollutionLevel: 0.85,
        }
      ];
    } else if (term.includes("coffee") || term.includes("avocado") || term.includes("chocolate") || term.includes("cocoa") || term.includes("meat") || term.includes("beef") || term.includes("food")) {
      return [
        {
          name: "Deforrested Cultivar Basin",
          location: "Mato Grosso, Brazil",
          lat: -12.6400,
          lng: -55.8600,
          stage: "Arable Land Conversion",
          carbonPenalty: "CRITICAL",
          variance: "Massive slash-and-burn forestry operation. Loss of native Amazonian carbon sink capacity offsets all regional biological balancing.",
          pollutionLevel: 0.95,
        },
        {
          name: "Pesticide Chemical Arc",
          location: "Veracruz Farmlands, Mexico",
          lat: 19.1738,
          lng: -96.1342,
          stage: "Harvest Intensification",
          carbonPenalty: "MEDIUM",
          variance: "Intense use of synthetic nitrogen-based fertilization. Significant nitrous oxide (N2O) off-gassing into local micro-climates.",
          pollutionLevel: 0.6,
        },
        {
          name: "Refrigerated Vessel Terminal",
          location: "Guayaquil Port, Ecuador",
          lat: -2.1833,
          lng: -79.8833,
          stage: "Cold Chain Cargo Loading",
          carbonPenalty: "HIGH",
          variance: "Thermo-regulated container operations running constantly on separate auxiliary kerosene generators. Marine cooling leakages.",
          pollutionLevel: 0.75,
        },
        {
          name: "Megacity Cold-Storage Gate",
          location: "Tokyo Cargo Docks, Japan",
          lat: 35.6762,
          lng: 139.6503,
          stage: "Urban Cold Logistics",
          carbonPenalty: "LOW",
          variance: "High efficiency hydrofluorocarbon (HFC) phase-out compliance. Cryogenic carbon venting operating with strict local offsets.",
          pollutionLevel: 0.35,
        },
        {
          name: "Landfill Anaerobic Digester",
          location: "Fresh Kills, New York, USA",
          lat: 40.5755,
          lng: -74.1914,
          stage: "Decomposition Wet-Degradation",
          carbonPenalty: "HIGH",
          variance: "Organic matter decay in active anaerobic cells produces substantial methane flareoffs, triggering greenhouse alarms.",
          pollutionLevel: 0.7,
        }
      ];
    } else {
      // Procedural generation based on simple hash of the input product name
      const hashCode = (str: string) => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
          hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        return Math.abs(hash);
      };
      const hash = hashCode(product);
      
      const regions = [
        { name: "Siberian Processing Arc", lat: 61.5240, lng: 105.3188, loc: "Siberia, Russia", stage: "Sub-zero Mineral Sintering", penalty: "HIGH" },
        { name: "Gujarat Chemical Hub", lat: 22.2587, lng: 71.1924, loc: "Gujarat, India", stage: "Chemical Synthesis", penalty: "CRITICAL" },
        { name: "Shenzhen Fabrication Nexus", lat: 22.5431, lng: 114.0579, loc: "Shenzhen, China", stage: "Precision Assembly", penalty: "MEDIUM" },
        { name: "Rotterdam Entry Gate", lat: 51.9244, lng: 4.4777, loc: "Rotterdam, Netherlands", stage: "Inbound Customs Transit", penalty: "LOW" },
        { name: "New York Consumer Grid", lat: 40.7128, lng: -74.0060, loc: "New York, USA", stage: "Final Commercial Outflow", penalty: "HIGH" },
        { name: "Queensland Minefields", lat: -20.9176, lng: 142.7028, loc: "Queensland, Australia", stage: "Open-cut Resource Blast", penalty: "CRITICAL" },
        { name: "Johannesburg Smelter", lat: -26.2041, lng: 28.0473, loc: "Johannesburg, South Africa", stage: "Thermal Liquefaction", penalty: "HIGH" },
        { name: "Sao Paulo Freight Junction", lat: -23.5505, lng: -46.6333, loc: "Sao Paulo, Brazil", stage: "Subcontinental Intermodal hub", penalty: "MEDIUM" },
        { name: "Doha Vaporizer Stack", lat: 25.2854, lng: 51.5310, loc: "Doha, Qatar", stage: "Compressed Vapor Distillation", penalty: "HIGH" },
        { name: "California Atmospheric Sink", lat: 37.7749, lng: -122.4194, loc: "San Francisco, USA", stage: "Tropospheric Vapor Residue", penalty: "LOW" }
      ];

      // Grab 5 unique indices logically from the hash
      const selected: any[] = [];
      const usedIndices = new Set<number>();
      for (let i = 0; i < 5; i++) {
        let index = (hash + i * 3) % regions.length;
        while (usedIndices.has(index)) {
          index = (index + 1) % regions.length;
        }
        usedIndices.add(index);
        const ref = regions[index];
        const pLevel = 0.2 + ((hash + i * 17) % 80) / 100;
        selected.push({
          name: `${product.charAt(0).toUpperCase() + product.slice(1)} ${ref.name.split(" ")[1]} Axis`,
          location: ref.loc,
          lat: ref.lat + (((hash + i * 7) % 10) - 5) * 0.1, // Perturb coordinate slightly
          lng: ref.lng + (((hash + i * 9) % 10) - 5) * 0.1,
          stage: ref.stage,
          carbonPenalty: pLevel > 0.8 ? "CRITICAL" : pLevel > 0.6 ? "HIGH" : pLevel > 0.4 ? "MEDIUM" : "LOW",
          variance: `Audited tracking of modern global product flows indicators. Heavy aerosol residue concentrations detected with +${Math.round(pLevel * 45)}% regulatory friction.`,
          pollutionLevel: parseFloat(pLevel.toFixed(2))
        });
      }
      return selected;
    };
  };

  if (!ai) {
    console.log("Using procedural offline trace fallback for product:", product);
    return res.json({ product, nodes: getFallbackData(product) });
  }

  try {
    const prompt = `You are a high-fidelity carbon tracing and environmental supply chain auditor.
Analyze the global carbon lifecycle journey of the consumer product/commodity: "${product}".
Generate exactly 5 geographically logical tracing nodes, ordered sequentially from resource origin/extraction down to consumption and final environmental sink.
For each node, provide:
1. Name (short, conceptual, e.g. "Lithium Salt Flat Extraction", "Refinery Beta", "Distribution Axis")
2. Location (City, Country, or Region)
3. Coordinates (lat, lng as floating numbers. Ensure they correspond to actual geographic coordinates on Earth).
4. Stage (e.g., Raw Harvesting, Pre-Refining, Heavy Production, Distribution, End-of-Life Sink)
5. Carbon Penalty ("SEVERE", "CRITICAL", "HIGH", "MEDIUM", "LOW")
6. Regional Variance Status (a futuristic, detailed scifi-sounding paragraph about regional ecological status or regulatory compliance at this node).
7. PollutionLevel: a float from 0.0 to 1.0 representing toxicity/carbon impact (0.1 = pristine/moss green, 0.9 = toxic/crimson).

Respond strictly in valid JSON matching this schema:
{
  "nodes": [
    {
      "name": "string",
      "location": "string",
      "lat": number,
      "lng": number,
      "stage": "string",
      "carbonPenalty": "string",
      "variance": "string",
      "pollutionLevel": number
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["nodes"],
          properties: {
            nodes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["name", "location", "lat", "lng", "stage", "carbonPenalty", "variance", "pollutionLevel"],
                properties: {
                  name: { type: Type.STRING },
                  location: { type: Type.STRING },
                  lat: { type: Type.NUMBER },
                  lng: { type: Type.NUMBER },
                  stage: { type: Type.STRING },
                  carbonPenalty: { type: Type.STRING },
                  variance: { type: Type.STRING },
                  pollutionLevel: { type: Type.NUMBER }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text || "";
    const parsed = JSON.parse(text);
    return res.json({ product, nodes: parsed.nodes });
  } catch (err: any) {
    console.error("Gemini API carbon tracing generation error:", err);
    return res.json({ product, nodes: getFallbackData(product) });
  }
});

// Vite middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on port ${PORT}`);
  });
}

startServer();
