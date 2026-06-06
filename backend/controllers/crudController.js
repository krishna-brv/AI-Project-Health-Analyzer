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
      const filter = projectScoped ? { _id: req.params.id, projectId: req.params.projectId } : { _id: req.params.id };
      const doc = await Model.findOne(filter);
      if (!doc) return res.status(404).json({ message: "Record not found" });
      res.json(doc);
    }),
    update: asyncHandler(async (req, res) => {
      const filter = projectScoped ? { _id: req.params.id, projectId: req.params.projectId } : { _id: req.params.id };
      const doc = await Model.findOneAndUpdate(filter, req.body, { new: true, runValidators: true });
      if (!doc) return res.status(404).json({ message: "Record not found" });
      res.json(doc);
    }),
    remove: asyncHandler(async (req, res) => {
      const filter = projectScoped ? { _id: req.params.id, projectId: req.params.projectId } : { _id: req.params.id };
      const doc = await Model.findOneAndDelete(filter);
      if (!doc) return res.status(404).json({ message: "Record not found" });
      res.json({ message: "Deleted" });
    })
  };
}
