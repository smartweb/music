import type { TripPlan, TripRequest } from "../types";

export interface LongxiaClientConfig {
  bearerToken?: string;
  baseUrl?: string;
}

export interface RecommendationResult {
  plans: TripPlan[];
  source: "mock" | "longxia-code-mode";
}

export class LongxiaClient {
  private readonly baseUrl: string;
  private readonly bearerToken?: string;

  constructor(config: LongxiaClientConfig = {}) {
    this.baseUrl = config.baseUrl ?? "https://api.longxiachuxing.com";
    this.bearerToken = config.bearerToken;
  }

  async recommendWithCodeMode(_request: TripRequest): Promise<RecommendationResult> {
    if (!this.bearerToken) {
      throw new Error("Missing LONGXIA_BEARER_TOKEN. Use mock planner until credentials are configured.");
    }

    // The production implementation should call /open/v1/mcp/code and run a
    // Code Mode script that searches flights, buses, hotels, and filters plans
    // in the sandbox before returning the three user-facing recommendations.
    const response = await fetch(`${this.baseUrl}/open/v1/mcp/code`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.bearerToken}`
      },
      body: JSON.stringify({ code: "// TODO: inject generated Code Mode planner script" })
    });

    if (!response.ok) {
      throw new Error(`Longxia Code Mode failed: ${response.status}`);
    }

    return response.json();
  }
}
