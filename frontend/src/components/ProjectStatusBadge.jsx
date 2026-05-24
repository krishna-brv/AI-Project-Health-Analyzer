import React from "react";
import { statusTone } from "../utils/format";

export default function ProjectStatusBadge({ status }) {
  return <span className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${statusTone(status)}`}>{status}</span>;
}
