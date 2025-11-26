const API_URL = "http://127.0.0.1:5000";

export async function predictTomato(imageFile, modelName, source) {
  const formData = new FormData();
  formData.append("image", imageFile);
  formData.append("model", modelName);
  formData.append("source", source);

  const response = await fetch(`${API_URL}/api/predict`, {
    method: "POST",
    body: formData
  });

  return response.json();
}
