import type { Express } from "express";
import { filterAndSortCalls, summarizeCalls } from "../shared/filterCalls";
import { callsToCsv } from "./csv";
import { parseCallQuery } from "./parseQuery";
import { getAllCalls, getCallById } from "./store";

export function registerCallRoutes(app: Express): void {
  app.get("/api/calls/export.csv", (req, res) => {
    const filters = parseCallQuery(req.query);
    const rows = filterAndSortCalls(getAllCalls(), filters);
    const csv = callsToCsv(rows);
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="calls.csv"');
    res.send(Buffer.from(csv, "utf8"));
  });

  app.get("/api/calls/:id", (req, res) => {
    const id = req.params.id;
    const call = id ? getCallById(id) : undefined;
    if (!call) {
      res.status(404).json({ error: "Call not found" });
      return;
    }
    res.json(call);
  });

  app.get("/api/calls", (req, res) => {
    const filters = parseCallQuery(req.query);
    const filtered = filterAndSortCalls(getAllCalls(), filters);
    const start = (filters.page - 1) * filters.pageSize;
    const items = filtered.slice(start, start + filters.pageSize);

    res.json({
      items,
      total: filtered.length,
      page: filters.page,
      pageSize: filters.pageSize,
      summary: summarizeCalls(filtered),
    });
  });
}
