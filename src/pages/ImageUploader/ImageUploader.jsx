import { useState, useRef } from "react";
import { predictTomato } from "../../services/api";
import "bootstrap/dist/css/bootstrap.min.css";
import "./ImageUploader.css";

export default function ImageUploader() {
  const [image, setImage] = useState(null);
  const [model, setModel] = useState("resnet50");
  const [result, setResult] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [source, setSource] = useState("upload"); // <-- NUEVO

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      alert("Please select or capture an image first.");
      return;
    }

    const data = await predictTomato(image, model, source); // <-- ENVÍA SOURCE
    setResult(data);
  };

  // Camera Start
  const openCamera = async () => {
    setCameraActive(true);

    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    videoRef.current.srcObject = stream;
  };

  // Cancel Camera
  const cancelCamera = () => {
    setCameraActive(false);
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
    }
  };

  // Capture Photo
  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      setImage(new File([blob], "camera_capture.jpg", { type: "image/jpeg" }));
      setSource("camera"); // <-- MARCAR COMO IMAGEN DESDE LA CÁMARA
    });

    cancelCamera();
  };

  return (
    <div className="page-wrap container py-4">
      <div className="row g-4 uploader-container">

        {/* LEFT PANEL */}
        <div className="col-12 col-lg-7">
          <h2 className="section-title">Image Analysis</h2>
          <p className="section-desc">
            Upload or capture an image and select a model to analyze tomato condition.
          </p>

          <div className="form-card p-4">
            <form onSubmit={handleSubmit}>

              <div className="row g-2 align-items-center mb-3">
                {/* File Input */}
                <div className="col-12 col-md-6">
                  <label className="custom-file-upload w-100">
                    Choose File
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        setImage(e.target.files[0]);
                        setSource("upload");
                      }}
                    />
                  </label>
                </div>


                {/* Model Select */}
                <div className="col-12 col-md-6">
                  <select
                    className="form-select"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                  >
                    <option value="resnet50">ResNet50 (Classifier)</option>
                    <option value="mobilenetv2">MobileNetV2 (Classifier)</option>
                    <option value="inceptionv3">InceptionV3 (Classifier)</option>
                    <option value="yolo-seg">YOLO Instance Segmentation (.pt)</option>
                  </select>
                </div>
              </div>

              {/* Camera Button */}
              <button
                type="button"
                className="btn btn-dark w-100 mb-2"
                onClick={openCamera}
              >
                Open Camera
              </button>

              {/* Analyze Button */}
              <button className="btn btn-success w-100" type="submit">
                Analyze
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="col-12 col-lg-5">
          <div className="preview-card p-3">

            {/* CAMERA MODE */}
            {cameraActive ? (
              <div className="camera-container text-center">
                <video ref={videoRef} autoPlay className="camera-feed mb-2"></video>

                <button className="btn btn-success w-100 mb-2" onClick={capturePhoto}>
                  Capture Photo
                </button>

                <button className="btn btn-cancel-camera w-100" onClick={cancelCamera}>
                  Cancel
                </button>

                <canvas ref={canvasRef} className="hidden-canvas"></canvas>
              </div>
            ) : (
              <>
                {/* Image Preview */}
                {image ? (
                  <>
                    <img
                      className="preview-img"
                      src={URL.createObjectURL(image)}
                      alt="preview"
                    />
                    <div className="file-name text-center">{image.name}</div>
                  </>
                ) : (
                  <>
                    <div className="preview-placeholder"></div>
                    <div className="file-name text-center">No image selected</div>
                  </>
                )}
              </>
            )}

            {/* RESULTS: CLASSIFICATION */}
            {result?.type === "classification" && (
              <div className="result mt-3 p-3">
                <h4 className="mb-2">Result</h4>
                <p><strong>Prediction:</strong> {result.prediction}</p>
                <p><strong>Confidence:</strong> {result.confidence}%</p>
                <p><strong>Model:</strong> {result.model_used}</p>
              </div>
            )}

            {/* RESULTS: SEGMENTATION */}
            {result?.type === "segmentation" && (
              <div className="segmentation-output mt-3 p-3 result">
                <h4>Processed Image</h4>

                <img
                  src={`data:image/jpeg;base64,${result.prediction_image}`}
                  alt="processed"
                  className="preview-img mb-3"
                />

                <p><strong>Total instances detected:</strong> {result.total_instances}</p>

                <h5 className="mt-3">Detections</h5>
                <ul>
                  {result.detections.map((det, index) => (
                    <li key={index}>
                      <strong>{det.class}</strong> — {det.confidence}% confidence
                    </li>
                  ))}
                </ul>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
