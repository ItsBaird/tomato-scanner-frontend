import React, { useEffect, useState } from "react";
import "./History.css";

export default function History() {
  const [history, setHistory] = useState([]);
  const [filtered, setFiltered] = useState([]);

  const [filterDate, setFilterDate] = useState("");
  const [filterModel, setFilterModel] = useState("");
  const [filterType, setFilterType] = useState("");

  const [models, setModels] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/history")
      .then(res => res.json())
      .then(data => {
        setHistory(data);
        setFiltered(data);

        const uniqueModels = [...new Set(data.map(item => item.model_used))];
        setModels(uniqueModels);
      })
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    let temp = [...history];

    if (filterDate) {
      temp = temp.filter(item => {
        const d = new Date(item.date);

        // Formato local YYYY-MM-DD
        const local = new Date(d.getTime() - (d.getTimezoneOffset() * 60000))
          .toISOString()
          .split("T")[0];

        return local === filterDate;
      });
    }

    if (filterModel) {
      temp = temp.filter(item =>
        item.model_used.toLowerCase() === filterModel.toLowerCase()
      );
    }

    if (filterType) {
      temp = temp.filter(item =>
        item.task_type.toLowerCase() === filterType.toLowerCase()
      );
    }

    setFiltered(temp);
  }, [filterDate, filterModel, filterType, history]);

  return (
    <div className="page-wrap container py-4">

      <h2 className="section-title mb-4">Results History</h2>

      {/* FILTER BAR */}
      <div className="form-card p-3 mb-4">
        <div className="row g-3">

          <div className="col-md-4">
            <label className="form-label fw-bold">Date</label>
            <input
              type="date"
              className="form-control"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </div>

          <div className="col-md-4">
            <label className="form-label fw-bold">Model</label>
            <select
              className="form-select"
              value={filterModel}
              onChange={(e) => setFilterModel(e.target.value)}
            >
              <option value="">All</option>
              {models.map(model => (
                <option key={model} value={model}>{model}</option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label fw-bold">Type</label>
            <select
              className="form-select"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="">All</option>
              <option value="classification">Classification</option>
              <option value="segmentation">Segmentation</option>
            </select>
          </div>

        </div>
      </div>

      {/* NO RESULTS */}
      {filtered.length === 0 && (
        <p className="text-muted">No records match the selected filters.</p>
      )}

      <div className="row g-4">
        {filtered.map(item => (
          <div key={item._id} className="col-md-6 col-lg-4">

            <div className={`history-card p-3 ${item.task_type === "segmentation" ? "has-two-images" : ""}`}>

              {/* META INFO */}
              <div className="meta">
                <h5 className="task-title">{item.task_type.toUpperCase()}</h5>
                <p><b>Model:</b> {item.model_used}</p>
                <p><b>Date:</b> {new Date(item.date).toLocaleString()}</p>

                {/* NEW → filename + source */}
                <p><b>Filename:</b> {item.input.filename}</p>
                <p><b>Source:</b> {item.input.source}</p>
              </div>

              <div className="card-body-flex">

                {/* UNIFIED IMAGE AREA */}
                <div className="image-pool">

                  {/* Original image */}
                  <div className="history-img-wrapper">
                    <img
                      src={`data:image/jpeg;base64,${item.input.image_base64}`}
                      alt="input"
                      className="history-img"
                    />
                  </div>

                  {/* Segmentation output */}
                  {item.task_type === "segmentation" && (
                    <div className="history-img-wrapper">
                      <img
                        src={`data:image/jpeg;base64,${item.output.processed_image}`}
                        alt="processed"
                        className="history-img"
                      />
                    </div>
                  )}

                </div>

                {/* DETAILS PANEL */}
                <div className="details">

                  {/* CLASSIFICATION */}
                  {item.task_type === "classification" && (
                    <>
                      <p><b>Class:</b> {item.output.class}</p>
                      <p><b>Confidence:</b> {item.output.confidence.toFixed(2)}%</p>
                    </>
                  )}

                  {/* SEGMENTATION */}
                  {item.task_type === "segmentation" && (
                    <>
                      <p><b>Total Instances:</b> {item.output.total_instances}</p>

                      {/* NEW → List of detections */}
                      <div className="detections-box">
                        <b>Detections:</b>
                        <ul className="detection-list">
                          {item.output.detections.map((det, index) => (
                            <li key={index}>
                              {det.class} — {det.confidence}%
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}

                </div>

              </div>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}
