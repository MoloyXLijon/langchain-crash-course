import fs from "node:fs";
import { tool } from "langchain";
import { z } from "zod";
import { sources } from "./tools.js";

export const widgetSchema = z.object({
  id: z.string().describe("A short unique id, like servers-status."),
  type: z
    .enum(["metric", "status", "table", "lineChart", "expiryTracker", "activityTimeline"])
    .describe(
      "metric: one big number. status: whether things are running. table: rows and columns. lineChart: the server's CPU and memory usage over time, nothing else. expiryTracker: how many days are left. activityTimeline: what happened recently.",
    ),
  title: z.string().describe("A short title that matches what the widget shows."),
  source: z.enum(sources).describe("Which data the widget shows."),
  size: z.enum(["small", "medium", "large"]),
});

const canvasFile = "canvas.json";

export const canvas = fs.existsSync(canvasFile)
  ? JSON.parse(fs.readFileSync(canvasFile, "utf8"))
  : { widgets: [] };

function saveCanvas() {
  fs.writeFileSync(canvasFile, JSON.stringify(canvas, null, 2));
}

export const addWidgetTool = tool(
  (widget) => {
    const index = canvas.widgets.findIndex((w) => w.id === widget.id);
    if (index === -1) canvas.widgets.push(widget);
    else canvas.widgets[index] = widget;
    console.log("addWidget", JSON.stringify(widget));
    saveCanvas();
    return "Widget added.";
  },
  {
    name: "addWidget",
    description: "Add a widget to the user's canvas. The widget loads its own data.",
    schema: widgetSchema,
  },
);

export const getCanvasTool = tool(() => JSON.stringify(canvas), {
  name: "getCanvas",
  description: "Read the widgets now on the canvas, in order.",
  schema: z.object({}),
});

export const updateWidgetTool = tool(
  ({ id, changes }) => {
    const widget = canvas.widgets.find((w) => w.id === id);
    if (!widget) return `No widget with id ${id}.`;
    Object.assign(widget, changes);
    saveCanvas();
    return "Widget updated.";
  },
  {
    name: "updateWidget",
    description: "Change a widget that is already on the canvas: its title, size or filter.",
    schema: z.object({
      id: z.string(),
      changes: z.object({
        title: z.string().optional(),
        size: z.enum(["small", "medium", "large"]).optional(),
        filter: z
          .object({
            field: z.string(),
            equals: z.union([z.string(), z.number(), z.boolean()]),
          })
          .optional()
          .describe("Show only rows where field equals the value. Use the exact field names from readServerData."),
      }),
    }),
  },
);

export const moveWidgetTool = tool(
  ({ id, position }) => {
    const index = canvas.widgets.findIndex((w) => w.id === id);
    if (index === -1) return `No widget with id ${id}.`;
    const [widget] = canvas.widgets.splice(index, 1);
    canvas.widgets.splice(position, 0, widget);
    saveCanvas();
    return "Widget moved.";
  },
  {
    name: "moveWidget",
    description: "Move a widget to a new position. 0 is the top.",
    schema: z.object({ id: z.string(), position: z.number().int().min(0) }),
  },
);

export const removeWidgetTool = tool(
  ({ id }) => {
    if (!canvas.widgets.some((w) => w.id === id)) return `No widget with id ${id}.`;
    canvas.widgets = canvas.widgets.filter((w) => w.id !== id);
    saveCanvas();
    return "Widget removed.";
  },
  {
    name: "removeWidget",
    description: "Remove a widget from the canvas.",
    schema: z.object({ id: z.string() }),
  },
);
