import apiClient from "@/lib/apiClient";
import { TEMPLATE_CONFIG } from "@/config/template.config";

export const editorApi = {
  getSiteData: async (
    site: string = "",
    status: "draft" | "published" = "published",
    pageSlug?: string,
  ): Promise<Record<string, unknown>> => {
    try {
      const params = site ? { site, status } : { status };
      const headers = site ? { "x-tenant-id": site } : undefined;
      const pagesToFetch = pageSlug
        ? [pageSlug]
        : [...TEMPLATE_CONFIG.pageSlugs];

      const requests = [
        apiClient.get<{ data?: Record<string, unknown> }>("/site-data", {
          params,
          headers,
        }),
        ...pagesToFetch.map((slug) =>
          apiClient.get<{ data?: Record<string, unknown> }>(`/pages/${slug}`, {
            params,
            headers,
          }),
        ),
      ];

      const results = await Promise.allSettled(requests);
      const orderedResults = [...results.slice(1), results[0]].filter(Boolean);
      let combined: Record<string, unknown> = {};

      orderedResults.forEach((res) => {
        if (res.status === "fulfilled") {
          const raw = res.value.data;
          const payload =
            raw && typeof raw === "object" && "data" in raw && raw.data
              ? raw.data
              : raw;
          if (payload && typeof payload === "object") {
            combined = { ...combined, ...(payload as Record<string, unknown>) };
          }
        }
      });

      return combined;
    } catch {
      return {};
    }
  },

  uploadImage: async (formData: FormData): Promise<{ url?: string }> => {
    const rawBase = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    ).replace(/\/+$/, "");
    const uploadBase = rawBase.replace(
      new RegExp(`${TEMPLATE_CONFIG.apiPrefix}$`),
      "",
    );
    const res = await apiClient.post<{ url?: string; data?: { url?: string } }>(
      `${uploadBase}/admin/upload`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return {
      url: res.data?.url || res.data?.data?.url,
    };
  },

  saveDraft: async (
    globalData: Record<string, unknown>,
    pageDataMap: Record<string, Record<string, unknown>>,
  ) => {
    const promises: Promise<unknown>[] = [
      apiClient.post("/admin/site-data?status=draft", globalData),
    ];

    Object.entries(pageDataMap).forEach(([slug, data]) => {
      if (Object.keys(data).length > 0) {
        promises.push(
          apiClient.post(`/admin/pages/${slug}?status=draft`, data),
        );
      }
    });

    return Promise.all(promises);
  },

  publishSite: async () => {
    const res = await apiClient.post("/admin/publish");
    return res.data;
  },
};
