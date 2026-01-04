import Dexie from "dexie";

export const db = new Dexie("ExecutionOS");

db.version(1).stores({
  tasks: "++id,title,category,status,weight,targetDate,createdAt"
});
