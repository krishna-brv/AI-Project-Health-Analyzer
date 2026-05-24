import { asyncHandler } from "../utils/asyncHandler.js";

export function crudController(Model, projectScoped = false) {
  return {
    create: asyncHandler(async (req, res) => {
      const payload = projectScoped ? { ...req.body, projectId: req.params.projectId } : req.body;
      const doc = await Model.create(payload);
      res.status(201).json(doc);
    }),
    list: asyncHandler(async (req, res) => {
      const filter = projectScoped ? { projectId: req.params.projectId } : {};
      const docs = await Model.find(filter).sort("-createdAt");
      res.json(docs);
    }),
    get: asyncHandler(async (req, res) => {
      const doc = await Model.findById(req.params.id);
      if (!doc) return res.status(404).json({ message: "Record not found" });
      res.json(doc);
    }),
    update: asyncHandler(async (req, res) => {
      const doc = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!doc) return res.status(404).json({ message: "Record not found" });
      res.json(doc);
    }),
    remove: asyncHandler(async (req, res) => {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) return res.status(404).json({ message: "Record not found" });
      res.json({ message: "Deleted" });
    })
  };
}
