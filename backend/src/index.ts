import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { initDb, query } from "./db.js";
import { z } from "zod";
import type { Task } from "./types.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

const TaskCreateSchema = z.object({
  titulo: z.string().min(1),
  descripcion: z.string().optional().nullable().transform((v) => v ?? null),
  estado: z.enum(['pendiente', 'completada']).default('pendiente')
});

const TaskUpdateSchema = z.object({
  titulo: z.string().min(1).optional(),
  descripcion: z.string().optional().nullable().transform((v) => v ?? null),
  estado: z.enum(['pendiente', 'completada']).optional()
});

// Health
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// List all tasks
app.get("/api/tasks", async (_req, res) => {
  try {
    const result = await query("SELECT * FROM tasks ORDER BY id ASC");
    res.json(result.rows as Task[]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al listar tareas" });
  }
});

// Create
app.post("/api/tasks", async (req, res) => {
  const parse = TaskCreateSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const { titulo, descripcion, estado } = parse.data;
  try {
    const result = await query(
      `INSERT INTO tasks (titulo, descripcion, estado) VALUES ($1, $2, $3)
       RETURNING *`,
      [titulo, descripcion, estado]
    );
    res.status(201).json(result.rows[0] as Task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al crear tarea" });
  }
});

// Update
app.put("/api/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "ID inválido" });
  const parse = TaskUpdateSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const fields = [];
  const values: any[] = [];
  let idx = 1;

  for (const [k, v] of Object.entries(parse.data)) {
    fields.push(`${k} = $${idx++}`);
    values.push(v);
  }
  if (fields.length === 0) return res.status(400).json({ error: "Nada para actualizar" });
  values.push(id);

  try {
    const result = await query(
      `UPDATE tasks SET ${fields.join(", ")}, updated_at = NOW() WHERE id = $${idx} RETURNING *`,
      values
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "No encontrada" });
    res.json(result.rows[0] as Task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al actualizar tarea" });
  }
});

// Delete
app.delete("/api/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "ID inválido" });
  try {
    const result = await query("DELETE FROM tasks WHERE id = $1 RETURNING id", [id]);
    if (result.rowCount === 0) return res.status(404).json({ error: "No encontrada" });
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al eliminar tarea" });
  }
});

async function bootstrap() {
  let attempts = 0;
  const maxAttempts = 20;
  const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

  // Try to init DB table with retries (in case db is still starting)
  while (attempts < maxAttempts) {
    try {
      await initDb();
      console.log("DB ready.");
      break;
    } catch (e) {
      attempts++;
      console.log(`Esperando DB (${attempts}/${maxAttempts})...`);
      await delay(2000);
    }
  }
  app.listen(PORT, () => console.log(`Backend escuchando en :${PORT}`));
}

bootstrap().catch(err => {
  console.error("Fatal bootstrap error", err);
  process.exit(1);
});