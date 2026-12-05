import { Router, type IRouter } from "express";
import { db, siteContentTable, siteSettingsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/site-content", async (req, res) => {
  try {
    const allContent = await db.select().from(siteContentTable);
    return res.json(allContent);
  } catch (error) {
    req.log.error({ error }, "Failed to fetch site content");
    return res.status(500).json({ error: "Failed to fetch site content" });
  }
});

// GET /api/public-settings - Safe public site settings (WhatsApp, Academy info)
router.get("/public-settings", async (req, res) => {
  try {
    const rows = await db.select().from(siteSettingsTable);
    const settings: Record<string, any> = {};
    for (const r of rows) {
      settings[r.key] = r.value;
    }
    return res.json(settings);
  } catch (error) {
    req.log.error({ error }, "Failed to fetch public settings");
    return res.status(500).json({ error: "Failed to fetch public settings" });
  }
});

export default router;
