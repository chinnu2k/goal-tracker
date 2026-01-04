import { db } from "./db";

export async function exportBackup() {
  const tasks = await db.tasks.toArray();
  const blob = new Blob([JSON.stringify(tasks, null, 2)], {
    type: "application/json"
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `execution_backup_${new Date().toISOString().slice(0,10)}.json`;
  a.click();
}

export async function restoreBackup(file) {
  const text = await file.text();
  const tasks = JSON.parse(text);
  await db.tasks.clear();
  await db.tasks.bulkAdd(tasks);
}
