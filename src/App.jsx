import { useEffect, useState } from "react";
import { db } from "./db";
import { exportBackup, restoreBackup } from "./backup";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [category, setCategory] = useState("UPSC");

  const categories = ["UPSC","Tech","Gym","Diet"];

  async function loadTasks(date = selectedDate) {
    const day = date.toDateString();
    const data = await db.tasks
      .filter(t => new Date(t.targetDate).toDateString() === day)
      .toArray();
    setTasks(data);
  }

  useEffect(() => {
    loadTasks();
  }, [selectedDate]);

  async function addTask() {
    if (!title) return;
    await db.tasks.add({
      title,
      category,
      status: "pending",
      weight: 3,
      targetDate: selectedDate,
      createdAt: new Date()
    });
    setTitle("");
    loadTasks();
  }

  async function updateStatus(id, status) {
    await db.tasks.update(id, { status });
    loadTasks();
  }

  const total = tasks.reduce((a,t)=>a+t.weight,0);
  const done = tasks.filter(t=>t.status==="done")
                    .reduce((a,t)=>a+t.weight,0);
  const score = total ? Math.round((done/total)*100) : 0;

  return (
    <div className="container py-4">
      <div className="glass-card p-4">

        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>GOALS TRACKER - GENIE</h2>
          <div className="score-ring" style={{"--score":score}}>
            {score}%
          </div>
        </div>

        <DatePicker
          className="form-control mb-3"
          selected={selectedDate}
          onChange={(date)=>setSelectedDate(date)}
        />

        <div className="input-group mb-3">
          <select className="form-select" value={category}
            onChange={e=>setCategory(e.target.value)}>
            {categories.map(c=><option key={c}>{c}</option>)}
          </select>

          <input
            className="form-control"
            value={title}
            onChange={e=>setTitle(e.target.value)}
            placeholder="What will you execute today?"
          />

          <button className="btn btn-success" onClick={addTask}>Add</button>
        </div>

        <div className="row mt-3">
          {["UPSC","Tech","Gym","Diet"].map(cat => {
            const catTasks = tasks.filter(t=>t.category===cat);
            const total = catTasks.reduce((a,t)=>a+t.weight,0);
            const done = catTasks.filter(t=>t.status==="done")
                                .reduce((a,t)=>a+t.weight,0);
            const score = total ? Math.round((done/total)*100) : 0;

            return (
              <div className="col-md-3 mb-3" key={cat}>
                <div className="glass-card p-3 h-100">

                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h5>{cat}</h5>
                    <div className="score-ring" style={{"--score":score}}>
                      {score}%
                    </div>
                  </div>

                  {catTasks.map(t=>(
                    <div key={t.id} className="task-row d-flex justify-content-between p-2 mb-2">
                      <span className={t.status==="done"?"text-success":t.status==="missed"?"text-danger":"text-light"}>
                        {t.title}
                      </span>
                      <div>
                        <button className="btn btn-sm btn-outline-success me-1"
                          onClick={()=>updateStatus(t.id,"done")}>✔</button>
                        <button className="btn btn-sm btn-outline-danger"
                          onClick={()=>updateStatus(t.id,"missed")}>✖</button>
                      </div>
                    </div>
                  ))}

                </div>
              </div>
            )
          })}
        </div>


        <div className="d-flex justify-content-between mt-4">
          <button className="btn btn-outline-light" onClick={exportBackup}>⬇ Backup</button>
          <input type="file" accept=".json"
            onChange={e=>restoreBackup(e.target.files[0])}/>
        </div>

      </div>
    </div>
  );
}
